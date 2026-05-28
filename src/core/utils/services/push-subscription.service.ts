import { HttpClient } from '@angular/common/http';
import { computed, effect, Injectable, inject, Injector, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import { CurrentUser } from '../../auth/models/current-user.model';
import { AuthStorageService } from '../../auth/services/auth-storage.service';
import { PushServiceWorkerService } from './push-service-worker.service';

interface CreatePushSubscriptionRequest {
  endpoint: string;
  p256dh: string;
  auth: string;
  userAgent: string | null;
}

interface DisablePushSubscriptionRequest {
  endpoint: string;
}

interface PushSubscriptionResponse {
  id: number;
  role: string;
  endpoint: string;
  enabled: boolean;
  userAgent: string | null;
  createdAt: string;
  updatedAt: string;
  lastSeenAt: string | null;
}

interface PushPreferencesResponse {
  enabled: boolean;
  promptDismissed: boolean;
}

interface UpdatePushPreferencesRequest {
  enabled?: boolean;
  promptDismissed?: boolean;
}

interface PushPromptSnoozeState {
  remainingHiddenSessions: number;
  lastConsumedSessionMarker: string | null;
}

// Gere permission navigateur, abonnement push et synchronisation backend.
@Injectable({ providedIn: 'root' })
export class PushSubscriptionService {
  private static readonly promptSnoozeStoragePrefix = 'push.promptSnooze';
  private static readonly activationOwnerStoragePrefix = 'push.activationOwner';
  private static readonly browserSessionStorageKey = 'push.browserSessionId';
  private static readonly reminderHiddenSessions = 2;
  private static readonly blockedPermissionMessage =
    'Le navigateur a deja bloque les notifications pour ce site. Autorisez-les dans les parametres du site, puis revenez ici pour terminer l activation.';

  private readonly http = inject(HttpClient);
  private readonly authStorage = inject(AuthStorageService);
  private readonly pushServiceWorkerService = inject(PushServiceWorkerService);
  private readonly injector = inject(Injector);

  private readonly baseUrl = `${environment.apiBaseUrl}/api/push-subscriptions`;
  private readonly browserSessionId = this.readOrCreateBrowserSessionId();

  private initialized = false;
  private preferenceRequestId = 0;
  private lastSyncedEndpoint: string | null = null;
  private lastSyncedUserKey: string | null = null;

  private readonly permissionState = signal<NotificationPermission>(this.readPermissionState());
  private readonly preferencesLoadedState = signal(false);
  private readonly preferenceEnabledState = signal(false);
  private readonly syncingState = signal(false);
  private readonly enabledState = signal(false);
  private readonly errorState = signal<string | null>(null);
  private readonly promptDismissedState = signal(false);
  private readonly promptSnoozedState = signal(false);

  readonly permission = this.permissionState.asReadonly();
  readonly isSyncing = this.syncingState.asReadonly();
  readonly isEnabled = this.enabledState.asReadonly();
  readonly isPreferenceEnabled = this.preferenceEnabledState.asReadonly();
  readonly isPromptDismissed = this.promptDismissedState.asReadonly();
  readonly isPromptSnoozed = this.promptSnoozedState.asReadonly();
  readonly error = this.errorState.asReadonly();

  readonly isSupported = computed(() =>
    this.hasSupportedBrowserApis() && this.hasConfiguredPublicKey()
  );

  readonly canManageCurrentUser = computed(() =>
    this.isSupportedRole(this.authStorage.currentUser())
  );

  readonly isPermissionDenied = computed(() => this.permissionState() === 'denied');

  readonly isCurrentBrowserRegistered = computed(() => this.enabledState());

  readonly activationPromptTitle = computed(() =>
    this.isPermissionDenied()
      ? 'Notifications bloquees'
      : 'Activez les notifications navigateur'
  );

  readonly activationPromptMessage = computed(() =>
    this.isPermissionDenied()
      ? 'Le navigateur a memorise un refus pour ce site. Autorisez les notifications dans les parametres du site, puis revenez ici pour terminer l activation.'
      : 'Recevez vos notifications importantes meme lorsque l application est en arriere-plan.'
  );

  readonly activationPromptTone = computed<'info' | 'warning'>(() =>
    this.isPermissionDenied() ? 'warning' : 'info'
  );

  readonly shouldShowActivationPrompt = computed(() =>
    this.isSupported()
    && this.preferencesLoadedState()
    && this.isSupportedRole(this.authStorage.currentUser())
    && !this.enabledState()
    && (!this.promptDismissedState() || this.permissionState() !== 'granted')
    && !this.promptSnoozedState()
  );

  // Initialise la synchronisation push du navigateur courant.
  initialize(): void {
    if (this.initialized) {
      return;
    }

    this.initialized = true;
    this.refreshPermissionState();

    effect(
      () => {
        const currentUser = this.authStorage.currentUser();
        this.handleCurrentUserChange(currentUser);
      },
      {
        injector: this.injector,
        allowSignalWrites: true
      }
    );

    if (typeof window !== 'undefined') {
      window.addEventListener('focus', this.handleWindowFocus, { passive: true });
    }
  }

  // Demande la permission puis cree ou synchronise l abonnement du navigateur.
  async requestPermissionAndSubscribe(): Promise<boolean> {
    const currentUser = this.authStorage.getCurrentUser();

    if (!this.isSupported() || !this.isSupportedRole(currentUser)) {
      return false;
    }

    const requestId = this.beginPreferenceMutation();

    this.errorState.set(null);

    if (typeof Notification === 'undefined') {
      return false;
    }

    const currentPermission = this.permissionState();

    if (currentPermission === 'denied') {
      this.enabledState.set(false);
      this.errorState.set(PushSubscriptionService.blockedPermissionMessage);
      return false;
    }

    const permission = currentPermission === 'granted'
      ? 'granted'
      : await Notification.requestPermission();
    this.permissionState.set(permission);

    if (permission !== 'granted') {
      this.enabledState.set(false);
      if (permission === 'denied') {
        this.errorState.set(PushSubscriptionService.blockedPermissionMessage);
      }
      return false;
    }

    await this.waitForSyncIdle();

    const synced = await this.syncCurrentBrowserSubscription(true, true, true);

    if (!synced) {
      return false;
    }

    const preferencesUpdated = await this.updateCurrentUserPreferences(
      currentUser,
      requestId,
      { enabled: true, promptDismissed: false }
    );

    if (!preferencesUpdated || !this.isCurrentPreferenceRequest(currentUser, requestId)) {
      return false;
    }

    this.persistActivationOwner(currentUser);
    this.clearCurrentUserPromptSnooze();
    this.promptSnoozedState.set(false);
    return true;
  }

  // Active ou desactive les notifications du navigateur courant depuis l ecran de securite.
  async setCurrentBrowserNotificationsEnabled(enabled: boolean): Promise<boolean> {
    return enabled
      ? this.requestPermissionAndSubscribe()
      : this.disableNotificationsFromSettings();
  }

  // Desactive cote backend l abonnement push du navigateur courant.
  async disableCurrentBrowserSubscription(): Promise<boolean> {
    const currentUser = this.authStorage.getCurrentUser();

    if (!currentUser || !this.authStorage.getToken() || !this.isSupportedRole(currentUser)) {
      this.resetLocalSyncState();
      return true;
    }

    if (!this.hasSupportedBrowserApis()) {
      this.resetLocalSyncState();
      return true;
    }

    try {
      const subscription = await this.findCurrentBrowserSubscription();

      if (!subscription?.endpoint) {
        this.resetLocalSyncState();
        this.clearActivationOwner(currentUser);
        return true;
      }

      const body: DisablePushSubscriptionRequest = {
        endpoint: subscription.endpoint
      };

      await firstValueFrom(
        this.http.patch<void>(`${this.baseUrl}/disable`, body)
      );

      this.resetLocalSyncState();
      this.clearActivationOwner(currentUser);
      return true;
    } catch {
      this.resetLocalSyncState();
      return false;
    }
  }

  // Masque le bandeau d activation push.
  dismissActivationPrompt(): void {
    const userKey = this.buildUserKey(this.authStorage.getCurrentUser());

    if (!userKey) {
      return;
    }

    this.persistPromptSnoozeState(userKey, {
      remainingHiddenSessions: PushSubscriptionService.reminderHiddenSessions,
      lastConsumedSessionMarker: this.buildCurrentSessionMarker()
    });
    this.promptSnoozedState.set(true);
  }

  // Synchronise ou cree l abonnement courant si la permission est deja accordee.
  async syncCurrentSubscription(): Promise<boolean> {
    return this.syncCurrentBrowserSubscription(true, false, false);
  }

  // Reagit au retour au premier plan pour garder l etat push coherent.
  private handleWindowFocus = (): void => {
    this.refreshPermissionState();

    if (!this.shouldSyncForCurrentUser(this.authStorage.getCurrentUser())) {
      this.enabledState.set(false);
      return;
    }

    void this.syncCurrentSubscription();
  };

  // Gere les changements utilisateur sans re-envoyer inutilement la meme souscription.
  private handleCurrentUserChange(user: CurrentUser | null): void {
    this.refreshPermissionState();
    this.errorState.set(null);
    this.preferenceRequestId++;

    if (!this.isSupportedRole(user)) {
      this.resetLocalSyncState();
      this.resetPreferenceState();
      return;
    }

    this.resetLocalSyncState();
    this.resetPreferenceState();
    void this.loadCurrentUserPreferences(user, this.preferenceRequestId);
  }

  // Desactive explicitement les notifications pour ce navigateur sans toucher aux autres comptes.
  private async disableNotificationsFromSettings(): Promise<boolean> {
    const currentUser = this.authStorage.getCurrentUser();

    if (!currentUser || !this.authStorage.getToken() || !this.isSupportedRole(currentUser)) {
      return false;
    }

    const requestId = this.beginPreferenceMutation();

    const previousEnabled = this.preferenceEnabledState();
    const previousDismissed = this.promptDismissedState();
    const previousSnoozed = this.promptSnoozedState();
    const previousSnoozeState = this.buildUserKey(currentUser)
      ? this.readPromptSnoozeState(this.buildUserKey(currentUser)!)
      : null;

    this.preferenceEnabledState.set(false);
    this.promptDismissedState.set(true);
    this.promptSnoozedState.set(false);
    this.clearCurrentUserPromptSnooze();

    const preferencesUpdated = await this.updateCurrentUserPreferences(
      currentUser,
      requestId,
      { enabled: false, promptDismissed: true },
      () => {
        this.preferenceEnabledState.set(previousEnabled);
        this.promptDismissedState.set(previousDismissed);
        this.promptSnoozedState.set(previousSnoozed);
        const userKey = this.buildUserKey(currentUser);
        if (userKey && previousSnoozeState) {
          this.persistPromptSnoozeState(userKey, previousSnoozeState);
        }
      }
    );

    if (!preferencesUpdated) {
      return false;
    }

    const subscriptionDisabled = await this.disableCurrentBrowserSubscription();
    if (!subscriptionDisabled) {
      this.errorState.set(
        'Impossible de desactiver les notifications pour ce navigateur.'
      );
    }

    this.clearActivationOwner(currentUser);
    return subscriptionDisabled;
  }

  // Cree si besoin l abonnement navigateur puis le persiste cote backend.
  private async syncCurrentBrowserSubscription(
    createIfMissing: boolean,
    forceResync: boolean,
    allowPreferenceBypass: boolean
  ): Promise<boolean> {
    const currentUser = this.authStorage.getCurrentUser();

    if (this.syncingState() || !this.canSyncCurrentBrowserSubscription(currentUser, allowPreferenceBypass)) {
      return false;
    }

    this.syncingState.set(true);
    this.errorState.set(null);

    try {
      const registration = await this.pushServiceWorkerService.register();
      const expectedApplicationServerKey = this.decodeBase64Url(this.readPublicKey());

      if (!registration) {
        this.enabledState.set(false);
        return false;
      }

      let subscription = await registration.pushManager.getSubscription();

       if (
        subscription &&
        !this.matchesApplicationServerKey(subscription, expectedApplicationServerKey)
      ) {
        await subscription.unsubscribe();
        subscription = null;
      }

      if (!subscription && createIfMissing) {
        subscription = await this.createSubscriptionWithRecovery(
          registration,
          expectedApplicationServerKey
        );
      }

      if (!subscription) {
        this.enabledState.set(false);
        return false;
      }

      const userKey = this.buildUserKey(currentUser);
      const endpoint = subscription.endpoint;

      if (!forceResync && this.isAlreadySynced(userKey, endpoint)) {
        this.enabledState.set(true);
        return true;
      }

      await this.saveSubscription(subscription);

      this.lastSyncedUserKey = userKey;
      this.lastSyncedEndpoint = endpoint;
      this.enabledState.set(true);
      return true;
    } catch (error) {
      this.enabledState.set(false);
      this.errorState.set(this.resolveErrorMessage(error));
      return false;
    } finally {
      this.syncingState.set(false);
    }
  }

  // Cree une souscription push et retente une seule fois apres nettoyage du worker.
  private async createSubscriptionWithRecovery(
    registration: ServiceWorkerRegistration,
    applicationServerKey: Uint8Array
  ): Promise<PushSubscription> {
    try {
      return await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey
      });
    } catch (error) {
      await this.waitBeforeSubscriptionRetry();

      try {
        return await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey
        });
      } catch {
        // La seconde tentative locale echoue aussi, on repart d un worker propre.
      }

      const recoveredRegistration =
        await this.pushServiceWorkerService.resetPushRegistration();

      if (!recoveredRegistration) {
        throw error;
      }

      return recoveredRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey
      });
    }
  }

  // Persiste l abonnement navigateur vers l API backend securisee.
  private async saveSubscription(subscription: PushSubscription): Promise<void> {
    const body = this.toCreateRequest(subscription);

    await firstValueFrom(
      this.http.post<PushSubscriptionResponse>(this.baseUrl, body)
    );
  }

  // Retourne l abonnement push courant du navigateur si present.
  private async findCurrentBrowserSubscription(): Promise<PushSubscription | null> {
    const registration = await this.pushServiceWorkerService.register();

    if (!registration) {
      return null;
    }

    return registration.pushManager.getSubscription();
  }

  // Convertit l abonnement navigateur dans le format attendu par le backend.
  private toCreateRequest(subscription: PushSubscription): CreatePushSubscriptionRequest {
    const serialized = subscription.toJSON();
    const endpoint = serialized.endpoint ?? '';
    const p256dh = serialized.keys?.['p256dh'] ?? '';
    const auth = serialized.keys?.['auth'] ?? '';

    if (!endpoint || !p256dh || !auth) {
      throw new Error('Abonnement push navigateur incomplet.');
    }

    return {
      endpoint,
      p256dh,
      auth,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : null
    };
  }

  // Evite de republier la meme souscription pour le meme utilisateur.
  private isAlreadySynced(userKey: string | null, endpoint: string): boolean {
    return Boolean(
      userKey
      && this.lastSyncedUserKey === userKey
      && this.lastSyncedEndpoint === endpoint
    );
  }

  // Construit une cle stable d utilisateur pour dedupliquer la sync.
  private buildUserKey(user: CurrentUser | null): string | null {
    if (!user?.email || !user?.role) {
      return null;
    }

    return `${user.role}:${user.email.trim().toLowerCase()}`;
  }

  // Nettoie l etat local de synchronisation.
  private resetLocalSyncState(): void {
    this.lastSyncedEndpoint = null;
    this.lastSyncedUserKey = null;
    this.enabledState.set(false);
  }

  // Nettoie l etat en memoire des preferences push de l utilisateur courant.
  private resetPreferenceState(): void {
    this.preferenceEnabledState.set(false);
    this.promptDismissedState.set(false);
    this.promptSnoozedState.set(false);
    this.preferencesLoadedState.set(false);
  }

  // Verifie qu une souscription existante correspond bien a la cle VAPID courante.
  private matchesApplicationServerKey(
    subscription: PushSubscription,
    expectedApplicationServerKey: Uint8Array
  ): boolean {
    const currentApplicationServerKey = subscription.options?.applicationServerKey;

    if (!currentApplicationServerKey) {
      return false;
    }

    const currentBytes = new Uint8Array(currentApplicationServerKey);
    if (currentBytes.length !== expectedApplicationServerKey.length) {
      return false;
    }

    return currentBytes.every((value, index) => value === expectedApplicationServerKey[index]);
  }

  // Verifie si l utilisateur courant peut etre gere par le push.
  private shouldSyncForCurrentUser(user: CurrentUser | null): boolean {
    return Boolean(
      user
      && this.authStorage.getToken()
      && this.isSupportedRole(user)
      && this.hasSupportedBrowserApis()
      && this.hasConfiguredPublicKey()
      && this.permissionState() === 'granted'
      && this.preferencesLoadedState()
      && this.preferenceEnabledState()
    );
  }

  // Autorise une synchro navigateur ponctuelle meme avant que la preference soit confirmee.
  private canSyncCurrentBrowserSubscription(
    user: CurrentUser | null,
    allowPreferenceBypass: boolean
  ): boolean {
    return Boolean(
      user
      && this.authStorage.getToken()
      && this.isSupportedRole(user)
      && this.hasSupportedBrowserApis()
      && this.hasConfiguredPublicKey()
      && this.permissionState() === 'granted'
      && (allowPreferenceBypass || (this.preferencesLoadedState() && this.preferenceEnabledState()))
    );
  }

  // Filtre les roles réellement supportes par le push.
  private isSupportedRole(user: CurrentUser | null): user is CurrentUser {
    return user?.role === 'PATIENT'
      || user?.role === 'PHARMACIEN'
      || user?.role === 'ASSISTANT';
  }

  // Relit l etat courant de permission navigateur.
  private refreshPermissionState(): void {
    this.permissionState.set(this.readPermissionState());
  }

  // Lit l etat courant de permission en securisant le contexte navigateur.
  private readPermissionState(): NotificationPermission {
    if (typeof Notification === 'undefined') {
      return 'default';
    }

    return Notification.permission;
  }

  // Verifie que les APIs navigateur push sont disponibles.
  private hasSupportedBrowserApis(): boolean {
    return typeof window !== 'undefined'
      && typeof navigator !== 'undefined'
      && 'serviceWorker' in navigator
      && 'PushManager' in window
      && typeof Notification !== 'undefined';
  }

  // Verifie que la cle publique VAPID frontend est configuree.
  private hasConfiguredPublicKey(): boolean {
    return this.readPublicKey().length > 0;
  }

  // Relit la cle publique VAPID du frontend.
  private readPublicKey(): string {
    return environment.pushVapidPublicKey.trim();
  }

  // Decode une cle publique VAPID base64url en Uint8Array.
  private decodeBase64Url(value: string): Uint8Array {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padding = '='.repeat((4 - (normalized.length % 4)) % 4);
    const raw = atob(normalized + padding);

    return Uint8Array.from(raw, (char) => char.charCodeAt(0));
  }

  // Retourne un message simple si la synchro push echoue.
  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Impossible de synchroniser l abonnement push.';
  }

  // Recharge les preferences push du compte courant depuis la base de donnees.
  private async loadCurrentUserPreferences(user: CurrentUser, requestId: number): Promise<void> {
    this.preferencesLoadedState.set(false);

    try {
      const response = await firstValueFrom(
        this.http.get<PushPreferencesResponse>(`${this.baseUrl}/preferences`)
      );

      if (!this.isCurrentPreferenceRequest(user, requestId)) {
        return;
      }

      this.preferenceEnabledState.set(response.enabled);
      this.promptDismissedState.set(response.promptDismissed);
      this.promptSnoozedState.set(
        this.consumePromptSnoozeForCurrentSession(this.buildUserKey(user))
      );
      this.preferencesLoadedState.set(true);

      if (
        this.permissionState() === 'granted'
        && (!response.enabled || response.promptDismissed)
      ) {
        void this.recoverExistingBrowserActivation(user);
        return;
      }
    } catch {
      if (!this.isCurrentPreferenceRequest(user, requestId)) {
        return;
      }

      this.resetPreferenceState();
      this.errorState.set('Impossible de charger les preferences push de ce compte.');
      return;
    }

    if (!this.shouldSyncForCurrentUser(user)) {
      this.enabledState.set(false);
      return;
    }

    void this.syncCurrentSubscription();
  }

  // Repare les preferences quand ce navigateur possede deja une souscription active.
  private async recoverExistingBrowserActivation(user: CurrentUser): Promise<void> {
    if (!this.isCurrentUserStillActive(user) || this.permissionState() !== 'granted') {
      return;
    }

    if (!this.wasActivatedByCurrentUser(user)) {
      this.enabledState.set(false);
      return;
    }

    const hasBrowserSubscription = await this.hasExistingCurrentBrowserSubscription();
    if (!hasBrowserSubscription) {
      this.enabledState.set(false);
      this.clearActivationOwner(user);
      return;
    }

    const requestId = this.beginPreferenceMutation();
    const synced = await this.syncCurrentBrowserSubscription(false, true, true);

    if (!synced || !this.isCurrentPreferenceRequest(user, requestId)) {
      return;
    }

    const preferencesUpdated = await this.updateCurrentUserPreferences(
      user,
      requestId,
      { enabled: true, promptDismissed: false }
    );

    if (!preferencesUpdated || !this.isCurrentPreferenceRequest(user, requestId)) {
      return;
    }

    this.persistActivationOwner(user);
    this.clearCurrentUserPromptSnooze();
    this.promptSnoozedState.set(false);
  }

  // Persiste une mise a jour partielle des preferences push du compte courant.
  private async updateCurrentUserPreferences(
    user: CurrentUser,
    requestId: number,
    body: UpdatePushPreferencesRequest,
    rollback?: () => void
  ): Promise<boolean> {
    const currentUser = this.authStorage.getCurrentUser();

    if (!currentUser || !this.authStorage.getToken() || !this.isSupportedRole(currentUser)) {
      rollback?.();
      return false;
    }

    try {
      const response = await firstValueFrom(
        this.http.patch<PushPreferencesResponse>(`${this.baseUrl}/preferences`, body)
      );

      if (!this.isCurrentPreferenceRequest(user, requestId)) {
        return false;
      }

      this.preferenceEnabledState.set(response.enabled);
      this.promptDismissedState.set(response.promptDismissed);
      this.preferencesLoadedState.set(true);
      return true;
    } catch {
      rollback?.();
      this.errorState.set('Impossible de mettre a jour les preferences push de ce compte.');
      return false;
    }
  }

  // Verifie qu une reponse async concerne toujours l utilisateur actif.
  private isCurrentPreferenceRequest(user: CurrentUser, requestId: number): boolean {
    return requestId === this.preferenceRequestId
      && this.buildUserKey(this.authStorage.getCurrentUser()) === this.buildUserKey(user);
  }

  // Invalide les chargements plus anciens avant une mutation locale des preferences.
  private beginPreferenceMutation(): number {
    this.preferenceRequestId++;
    return this.preferenceRequestId;
  }

  // Memorise quel compte a explicitement active ce navigateur.
  private persistActivationOwner(user: CurrentUser): void {
    const userKey = this.buildUserKey(user);

    if (!userKey || typeof localStorage === 'undefined') {
      return;
    }

    localStorage.setItem(this.buildActivationOwnerStorageKey(), userKey);
  }

  // Supprime le proprietaire memorise apres une desactivation ou un logout.
  private clearActivationOwner(user: CurrentUser | null): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    const storedOwnerKey = this.readActivationOwner();
    const userKey = this.buildUserKey(user);

    if (!userKey || storedOwnerKey === userKey) {
      localStorage.removeItem(this.buildActivationOwnerStorageKey());
    }
  }

  // Verifie que la souscription de ce navigateur appartient bien au compte courant.
  private wasActivatedByCurrentUser(user: CurrentUser): boolean {
    const userKey = this.buildUserKey(user);
    return Boolean(userKey && this.readActivationOwner() === userKey);
  }

  // Lit l identifiant du compte qui a active ce navigateur en dernier.
  private readActivationOwner(): string | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    return localStorage.getItem(this.buildActivationOwnerStorageKey());
  }

  // Construit la cle locale du proprietaire de la souscription navigateur.
  private buildActivationOwnerStorageKey(): string {
    return PushSubscriptionService.activationOwnerStoragePrefix;
  }

  // Confirme qu aucune navigation n a change d utilisateur pendant l operation.
  private isCurrentUserStillActive(user: CurrentUser): boolean {
    return this.buildUserKey(this.authStorage.getCurrentUser()) === this.buildUserKey(user);
  }

  // Verifie si ce navigateur possede deja une souscription push exploitable.
  private async hasExistingCurrentBrowserSubscription(): Promise<boolean> {
    const registration = await this.pushServiceWorkerService.register();
    if (!registration) {
      return false;
    }

    const subscription = await registration.pushManager.getSubscription();
    return Boolean(subscription?.endpoint);
  }

  // Attend brièvement que le service push navigateur finisse son initialisation.
  private async waitBeforeSubscriptionRetry(): Promise<void> {
    await new Promise((resolve) => {
      setTimeout(resolve, 350);
    });
  }

  // Attend la fin d une synchro deja lancee avant une activation explicite.
  private async waitForSyncIdle(): Promise<void> {
    if (!this.syncingState()) {
      return;
    }

    for (let attempt = 0; attempt < 20; attempt++) {
      if (!this.syncingState()) {
        return;
      }

      await new Promise((resolve) => {
        setTimeout(resolve, 100);
      });
    }
  }

  // Lit l etat de report du bandeau pour l utilisateur courant sur ce navigateur.
  private readPromptSnoozeState(userKey: string): PushPromptSnoozeState | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const rawState = localStorage.getItem(this.buildPromptSnoozeStorageKey(userKey));
    if (!rawState) {
      return null;
    }

    try {
      const parsedState = JSON.parse(rawState) as Partial<PushPromptSnoozeState>;
      const remainingHiddenSessions = Number(parsedState.remainingHiddenSessions);

      if (!Number.isFinite(remainingHiddenSessions) || remainingHiddenSessions < 0) {
        localStorage.removeItem(this.buildPromptSnoozeStorageKey(userKey));
        return null;
      }

      return {
        remainingHiddenSessions,
        lastConsumedSessionMarker:
          typeof parsedState.lastConsumedSessionMarker === 'string'
            ? parsedState.lastConsumedSessionMarker
            : null
      };
    } catch {
      localStorage.removeItem(this.buildPromptSnoozeStorageKey(userKey));
      return null;
    }
  }

  // Sauvegarde le report du bandeau pour un seul utilisateur sur ce navigateur.
  private persistPromptSnoozeState(userKey: string, state: PushPromptSnoozeState): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.setItem(
      this.buildPromptSnoozeStorageKey(userKey),
      JSON.stringify(state)
    );
  }

  // Supprime le report local du bandeau pour l utilisateur courant.
  private clearCurrentUserPromptSnooze(): void {
    const userKey = this.buildUserKey(this.authStorage.getCurrentUser());

    if (!userKey || typeof localStorage === 'undefined') {
      return;
    }

    localStorage.removeItem(this.buildPromptSnoozeStorageKey(userKey));
  }

  // Consomme au maximum une session de report et dit si le bandeau doit rester masque.
  private consumePromptSnoozeForCurrentSession(userKey: string | null): boolean {
    if (!userKey) {
      return false;
    }

    const currentSessionMarker = this.buildCurrentSessionMarker();
    const existingState = this.readPromptSnoozeState(userKey);

    if (!existingState) {
      return false;
    }

    if (existingState.lastConsumedSessionMarker === currentSessionMarker) {
      return true;
    }

    if (existingState.remainingHiddenSessions <= 0) {
      this.clearCurrentUserPromptSnooze();
      return false;
    }

    const nextState: PushPromptSnoozeState = {
      remainingHiddenSessions: existingState.remainingHiddenSessions - 1,
      lastConsumedSessionMarker: currentSessionMarker
    };

    this.persistPromptSnoozeState(userKey, nextState);
    return true;
  }

  // Construit la cle locale du report de bandeau pour un utilisateur donne.
  private buildPromptSnoozeStorageKey(userKey: string): string {
    return `${PushSubscriptionService.promptSnoozeStoragePrefix}.${userKey}`;
  }

  // Retourne un identifiant stable pour la session navigateur courante.
  private readOrCreateBrowserSessionId(): string {
    if (typeof sessionStorage === 'undefined') {
      return 'server-session';
    }

    const existingSessionId = sessionStorage.getItem(
      PushSubscriptionService.browserSessionStorageKey
    );
    if (existingSessionId) {
      return existingSessionId;
    }

    const nextSessionId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(
      PushSubscriptionService.browserSessionStorageKey,
      nextSessionId
    );
    return nextSessionId;
  }

  // Construit le marqueur qui distingue les connexions d un meme utilisateur.
  private buildCurrentSessionMarker(): string {
    const currentToken = this.authStorage.getToken() ?? 'no-token';
    return `${this.browserSessionId}:${currentToken}`;
  }
}
