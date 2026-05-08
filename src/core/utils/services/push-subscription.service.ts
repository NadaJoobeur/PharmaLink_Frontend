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

// Gere permission navigateur, abonnement push et synchronisation backend.
@Injectable({ providedIn: 'root' })
export class PushSubscriptionService {
  private readonly http = inject(HttpClient);
  private readonly authStorage = inject(AuthStorageService);
  private readonly pushServiceWorkerService = inject(PushServiceWorkerService);
  private readonly injector = inject(Injector);

  private readonly baseUrl = `${environment.apiBaseUrl}/api/push-subscriptions`;
  private readonly promptDismissedStorageKey = 'push.notifications.prompt.dismissed';

  private initialized = false;
  private lastSyncedEndpoint: string | null = null;
  private lastSyncedUserKey: string | null = null;

  private readonly permissionState = signal<NotificationPermission>(this.readPermissionState());
  private readonly syncingState = signal(false);
  private readonly enabledState = signal(false);
  private readonly errorState = signal<string | null>(null);
  private readonly promptDismissedState = signal(this.readPromptDismissedState());

  readonly permission = this.permissionState.asReadonly();
  readonly isSyncing = this.syncingState.asReadonly();
  readonly isEnabled = this.enabledState.asReadonly();
  readonly error = this.errorState.asReadonly();

  readonly isSupported = computed(() =>
    this.hasSupportedBrowserApis() && this.hasConfiguredPublicKey()
  );

  readonly canRequestPermission = computed(() =>
    this.isSupported()
    && this.permissionState() === 'default'
    && this.isSupportedRole(this.authStorage.getCurrentUser())
  );

  readonly shouldShowActivationPrompt = computed(() =>
    this.canRequestPermission() && !this.promptDismissedState()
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
    if (!this.isSupported() || !this.isSupportedRole(this.authStorage.getCurrentUser())) {
      return false;
    }

    this.errorState.set(null);

    if (typeof Notification === 'undefined') {
      return false;
    }

    const permission = await Notification.requestPermission();
    this.permissionState.set(permission);

    if (permission !== 'granted') {
      this.enabledState.set(false);

      if (permission === 'denied') {
        this.dismissActivationPrompt();
      }

      return false;
    }

    this.resetPromptDismissal();
    return this.syncCurrentBrowserSubscription(true, true);
  }

  // Desactive cote backend l abonnement push du navigateur courant.
  async disableCurrentBrowserSubscription(): Promise<boolean> {
    const currentUser = this.authStorage.getCurrentUser();

    if (!currentUser || !this.authStorage.getToken() || !this.isSupportedRole(currentUser)) {
      this.resetLocalSyncState();
      return false;
    }

    if (!this.hasSupportedBrowserApis()) {
      this.resetLocalSyncState();
      return false;
    }

    try {
      const subscription = await this.findCurrentBrowserSubscription();

      if (!subscription?.endpoint) {
        this.resetLocalSyncState();
        return false;
      }

      const body: DisablePushSubscriptionRequest = {
        endpoint: subscription.endpoint
      };

      await firstValueFrom(
        this.http.patch<void>(`${this.baseUrl}/disable`, body)
      );

      this.resetLocalSyncState();
      return true;
    } catch {
      this.resetLocalSyncState();
      return false;
    }
  }

  // Masque le bandeau d activation push.
  dismissActivationPrompt(): void {
    this.promptDismissedState.set(true);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.promptDismissedStorageKey, 'true');
    }
  }

  // Synchronise ou cree l abonnement courant si la permission est deja accordee.
  async syncCurrentSubscription(): Promise<boolean> {
    return this.syncCurrentBrowserSubscription(true, false);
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

    if (!this.isSupportedRole(user)) {
      this.resetLocalSyncState();
      this.resetPromptDismissal();
      return;
    }

    if (this.permissionState() === 'default') {
      this.promptDismissedState.set(this.readPromptDismissedState());
    }

    if (!this.shouldSyncForCurrentUser(user)) {
      this.enabledState.set(false);
      return;
    }

    void this.syncCurrentSubscription();
  }

  // Cree si besoin l abonnement navigateur puis le persiste cote backend.
  private async syncCurrentBrowserSubscription(
    createIfMissing: boolean,
    forceResync: boolean
  ): Promise<boolean> {
    const currentUser = this.authStorage.getCurrentUser();

    if (this.syncingState() || !this.shouldSyncForCurrentUser(currentUser)) {
      return false;
    }

    this.syncingState.set(true);
    this.errorState.set(null);

    try {
      const registration = await this.pushServiceWorkerService.register();

      if (!registration) {
        this.enabledState.set(false);
        return false;
      }

      let subscription = await registration.pushManager.getSubscription();

      if (!subscription && createIfMissing) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: this.decodeBase64Url(this.readPublicKey())
        });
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

  // Verifie si l utilisateur courant peut etre gere par le push.
  private shouldSyncForCurrentUser(user: CurrentUser | null): boolean {
    return Boolean(
      user
      && this.authStorage.getToken()
      && this.isSupportedRole(user)
      && this.hasSupportedBrowserApis()
      && this.hasConfiguredPublicKey()
      && this.permissionState() === 'granted'
    );
  }

  // Filtre les roles reellement supportes par le push.
  private isSupportedRole(user: CurrentUser | null): boolean {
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

  // Relit l etat local de fermeture du bandeau.
  private readPromptDismissedState(): boolean {
    if (typeof localStorage === 'undefined') {
      return false;
    }

    return localStorage.getItem(this.promptDismissedStorageKey) === 'true';
  }

  // Reaffiche le bandeau si besoin.
  private resetPromptDismissal(): void {
    this.promptDismissedState.set(false);

    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.promptDismissedStorageKey);
    }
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
}
