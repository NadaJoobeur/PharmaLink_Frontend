import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, forkJoin, map, of, switchMap, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthStorageService } from '../../auth/services/auth-storage.service';
import {
  AuthenticatedSseClientService,
  AuthenticatedSseEvent,
  AuthenticatedSseSubscription
} from '../../auth/services/authenticated-sse-client.service';
import { AppVisibilityService } from '../../utils/services/app-visibility.service';
import { Medication } from '../models/medication.model';
import {
  PatientNotification,
  PatientNotificationStreamPayload,
  toPatientNotificationFromApi
} from '../models/notification.model';
import { Pharmacy } from '../models/pharmacy.model';
import {
  DEFAULT_PATIENT_SYSTEM_RULES,
  PatientSystemRules
} from '../models/patient-system-rules.model';
import {
  Reservation,
  ReservationMedication,
  ReservationStatus
} from '../models/reservation.model';
import {
  CreateReservationPayload,
  PatientProfile,
  PatientRepository,
  UpdatePatientProfilePayload
} from '../repositories/patient.repository';
import { PatientSystemRulesRepository } from '../repositories/patient-system-rules.repository';
import { PatientDataService } from '../services/patient-data.service';

const DEFAULT_PATIENT_LATITUDE = 36.8065;
const DEFAULT_PATIENT_LONGITUDE = 10.1815;
const DEFAULT_PATIENT_RADIUS_KM = 5;
const SELECTED_MEDICATIONS_STORAGE_KEY = 'patient.selectedMedications';
const SEARCH_QUERY_STORAGE_KEY = 'patient.searchQuery';

@Injectable({ providedIn: 'root' })
export class PatientAppFacade {
  private readonly repository = inject(PatientRepository);
  private readonly systemRulesRepository = inject(PatientSystemRulesRepository);
  private readonly authStorage = inject(AuthStorageService);
  private readonly dataService = inject(PatientDataService);
  private readonly sseClient = inject(AuthenticatedSseClientService);
  private readonly appVisibility = inject(AppVisibilityService);

  private readonly profileState = signal<PatientProfile | null>(null);
  private readonly medicationsState = signal<ReadonlyArray<Medication>>([]);
  private readonly pharmaciesState = signal<ReadonlyArray<Pharmacy>>([]);
  private readonly searchResultPharmaciesState = signal<ReadonlyArray<Pharmacy>>([]);
  private readonly reservationsState = signal<ReadonlyArray<Reservation>>([]);
  private readonly notificationsState = signal<ReadonlyArray<PatientNotification>>([]);
  private readonly systemRulesState = signal<PatientSystemRules>(DEFAULT_PATIENT_SYSTEM_RULES);

  private readonly selectedMedicationsState = signal<ReadonlyArray<string>>(this.readSelectedMedications());
  private readonly searchQueryState = signal<string>(this.readSearchQuery());
  private readonly scannedOrdonnanceState = signal<{ readonly hasScanned: boolean; readonly imageUrl: string | null }>(
    {
      hasScanned: false,
      imageUrl: null
    }
  );

  private readonly isInitializingState = signal(false);
  private readonly isInitializedState = signal(false);
  private readonly loadErrorState = signal<string | null>(null);

  private notificationStreamSubscription: AuthenticatedSseSubscription | null = null;
  private readonly notificationsStreamUrl = `${environment.apiBaseUrl}/api/notifications/stream`;

  readonly formFilters = this.dataService.formFilters;
  readonly dosageUnits = this.dataService.dosageUnits;

  readonly profile = computed(() => this.profileState());
  readonly reservations = computed(() => this.reservationsState());
  readonly notifications = computed(() => this.notificationsState());
  readonly selectedMedications = computed(() => this.selectedMedicationsState());
  readonly searchQuery = computed(() => this.searchQueryState());
  readonly hasScannedOrdonnance = computed(() => this.scannedOrdonnanceState().hasScanned);
  readonly unreadCount = computed(() => this.notificationsState().filter((notification) => !notification.read).length);
  readonly isInitializing = computed(() => this.isInitializingState());
  readonly isInitialized = computed(() => this.isInitializedState());
  readonly loadError = computed(() => this.loadErrorState());
  readonly systemRules = computed(() => this.systemRulesState());
  readonly isAppVisible = computed(() => this.appVisibility.isAppVisible());
  readonly isAppHidden = computed(() => this.appVisibility.isAppHidden());

  readonly activeReservations = computed(() =>
    this.reservationsState().filter(
      (reservation) => reservation.status === 'pending' || reservation.status === 'confirmed'
    )
  );

  get userName(): string {
    const profile = this.profileState();

    if (profile) {
      return `${profile.firstName} ${profile.lastName}`.trim();
    }

    const user = this.authStorage.getCurrentUser();
    if (!user) {
      return 'Patient';
    }

    return `${user.prenom} ${user.nom}`.trim() || 'Patient';
  }

  get userEmail(): string {
    return this.profileState()?.email ?? this.authStorage.getCurrentUser()?.email ?? '';
  }

  get medications(): ReadonlyArray<Medication> {
    return this.medicationsState();
  }

  get pharmacies(): ReadonlyArray<Pharmacy> {
    return this.pharmaciesState();
  }

  get searchResultPharmacies(): ReadonlyArray<Pharmacy> {
    return this.searchResultPharmaciesState();
  }

  getDefaultSearchRadius(): number {
    return this.defaultSearchRadius(this.systemRulesState());
  }

  clampSearchRadius(radiusKm: number): number {
    return this.normalizeRequestedRadius(radiusKm, this.systemRulesState());
  }

  // Charge l'etat patient principal.
  initialize(forceReload = false): void {
    const connectedEmail = this.authStorage.getCurrentUser()?.email?.trim().toLowerCase() ?? '';
    const loadedProfileEmail = this.profileState()?.email?.trim().toLowerCase() ?? '';
    const userChanged = Boolean(connectedEmail) && Boolean(loadedProfileEmail) && connectedEmail !== loadedProfileEmail;

    if (this.isInitializingState()) {
      return;
    }

    if (userChanged) {
      this.resetState();
    }

    if (this.isInitializedState() && !forceReload) {
      this.refreshNotifications();
      this.connectNotificationStream();
      return;
    }

    this.isInitializingState.set(true);
    this.loadErrorState.set(null);

    this.repository
      .getProfile()
      .pipe(
        tap((profile) => this.profileState.set(profile)),
        switchMap((profile) =>
          this.systemRulesRepository.getRules().pipe(
            catchError(() => of(DEFAULT_PATIENT_SYSTEM_RULES)),
            switchMap((systemRules) => {
              this.systemRulesState.set(systemRules);

              const latitude = profile.latitude ?? DEFAULT_PATIENT_LATITUDE;
              const longitude = profile.longitude ?? DEFAULT_PATIENT_LONGITUDE;
              const maxRadiusKm = this.maxSearchRadius(systemRules);

              return forkJoin({
                medications: this.repository.searchMedications().pipe(catchError(() => of([]))),
                pharmacies: this.repository
                  .searchPharmacies({
                    radiusKm: maxRadiusKm,
                    onlyOpen: false,
                    patientLatitude: latitude,
                    patientLongitude: longitude
                  })
                  .pipe(catchError(() => of([]))),
                reservations: this.repository.getReservations().pipe(catchError(() => of([]))),
                notifications: this.repository.getNotifications().pipe(catchError(() => of([])))
              });
            })
          )
        ),
        catchError((error: unknown) => {
          this.loadErrorState.set(this.resolveErrorMessage(error));
          return of({
            medications: [] as ReadonlyArray<Medication>,
            pharmacies: [] as ReadonlyArray<Pharmacy>,
            reservations: [] as ReadonlyArray<Reservation>,
            notifications: [] as ReadonlyArray<PatientNotification>
          });
        })
      )
      .subscribe((data) => {
        this.medicationsState.set(data.medications);
        this.pharmaciesState.set(data.pharmacies);
        this.reservationsState.set(data.reservations);
        this.notificationsState.set(data.notifications);
        this.isInitializedState.set(true);
        this.isInitializingState.set(false);
        this.connectNotificationStream();
      });
  }

  // Vide l'etat local patient.
  resetState(): void {
    this.disconnectNotificationStream();
    this.profileState.set(null);
    this.medicationsState.set([]);
    this.pharmaciesState.set([]);
    this.searchResultPharmaciesState.set([]);
    this.reservationsState.set([]);
    this.notificationsState.set([]);
    this.systemRulesState.set(DEFAULT_PATIENT_SYSTEM_RULES);
    this.selectedMedicationsState.set([]);
    this.searchQueryState.set('');
    this.scannedOrdonnanceState.set({
      hasScanned: false,
      imageUrl: null
    });
    this.isInitializingState.set(false);
    this.isInitializedState.set(false);
    this.loadErrorState.set(null);
    sessionStorage.removeItem(SELECTED_MEDICATIONS_STORAGE_KEY);
    sessionStorage.removeItem(SEARCH_QUERY_STORAGE_KEY);
  }

  // Memorise les medicaments selectionnes.
  setSelectedMedications(medicationIds: ReadonlyArray<string>): void {
    const normalized = [...medicationIds];
    this.selectedMedicationsState.set(normalized);
    sessionStorage.setItem(SELECTED_MEDICATIONS_STORAGE_KEY, JSON.stringify(normalized));
  }

  // Memorise la requete de recherche.
  setSearchQuery(query: string): void {
    this.searchQueryState.set(query);
    sessionStorage.setItem(SEARCH_QUERY_STORAGE_KEY, query);
  }

  // Met a jour le contexte ordonnance.
  setHasScannedOrdonnance(value: boolean, ordonnanceImageUrl: string | null = null): void {
    this.scannedOrdonnanceState.set({
      hasScanned: value,
      imageUrl: value ? ordonnanceImageUrl : null
    });
  }

  // Extrait une ordonnance depuis un fichier.
  extractOrdonnanceFromFile(file: File) {
    return this.repository.extractOrdonnanceFromFile(file);
  }

  // Cree une reservation patient.
  createReservation(
    pharmacyId: string,
    medications: ReadonlyArray<ReservationMedication>
  ) {
    if (medications.length === 0) {
      return of<Reservation | null>(null);
    }

    const ordonnanceContext = this.scannedOrdonnanceState();

    const payload: CreateReservationPayload = {
      pharmacyId,
      hasOrdonnance: ordonnanceContext.hasScanned && Boolean(ordonnanceContext.imageUrl),
      ordonnanceImageUrl: ordonnanceContext.hasScanned ? ordonnanceContext.imageUrl : null,
      medicaments: medications
    };

    return this.repository.createReservation(payload).pipe(
      tap((reservation) => {
        this.reservationsState.update((current) => [reservation, ...current]);
        this.setHasScannedOrdonnance(false, null);
        this.refreshNotifications();
      }),
      map((reservation) => reservation as Reservation | null),
      catchError(() => of<Reservation | null>(null))
    );
  }

  // Met a jour le statut d'une reservation.
  updateReservationStatus(reservationId: string, status: ReservationStatus): void {
    this.repository
      .updateReservationStatus(reservationId, status)
      .pipe(catchError(() => of(null)))
      .subscribe((reservation) => {
        if (!reservation) {
          return;
        }

        this.reservationsState.update((current) =>
          current.map((item) => (item.id === reservation.id ? reservation : item))
        );
        this.refreshNotifications();
      });
  }

  // Marque une notification comme lue.
  markNotificationRead(notificationId: string): void {
    this.notificationsState.update((current) =>
      current.map((notification) =>
        notification.id === notificationId ? { ...notification, read: true } : notification
      )
    );

    this.repository
      .markNotificationRead(notificationId)
      .pipe(catchError(() => of(null)))
      .subscribe((notification) => {
        if (!notification) {
          return;
        }

        this.notificationsState.update((current) =>
          current.map((item) => (item.id === notification.id ? notification : item))
        );
      });
  }

  // Marque toutes les notifications comme lues.
  markAllNotificationsRead(): void {
    const previous = this.notificationsState();
    this.notificationsState.update((current) =>
      current.map((notification) => ({ ...notification, read: true }))
    );

    this.repository
      .markAllNotificationsRead()
      .pipe(catchError(() => of(null)))
      .subscribe((notifications) => {
        if (!notifications) {
          this.notificationsState.set(previous);
          return;
        }

        this.notificationsState.set(notifications);
      });
  }

  // Supprime une notification.
  deleteNotification(notificationId: string): void {
    const previous = this.notificationsState();
    this.notificationsState.update((current) =>
      current.filter((notification) => notification.id !== notificationId)
    );

    this.repository
      .deleteNotification(notificationId)
      .pipe(catchError(() => of(null)))
      .subscribe((notifications) => {
        if (!notifications) {
          this.notificationsState.set(previous);
          return;
        }

        this.notificationsState.set(notifications);
      });
  }

  // Sauvegarde le profil patient.
  saveProfile(payload: UpdatePatientProfilePayload) {
    return this.repository.updateProfile(payload).pipe(
      tap((profile) => this.profileState.set(profile)),
      map((profile) => profile as PatientProfile | null),
      catchError(() => of<PatientProfile | null>(null))
    );
  }

  // Met a jour la localisation patient.
  updateLocation(latitude: number, longitude: number) {
    return this.repository.updateLocation(latitude, longitude).pipe(
      tap((profile) => {
        this.profileState.set(profile);
        this.refreshPharmacies(profile.latitude ?? latitude, profile.longitude ?? longitude);
      }),
      map(() => true),
      catchError(() => of(false))
    );
  }

  // Cherche les medicaments et enrichit le cache local.
  searchMedications(query: string, selectedForm: string, dosageAmount: string, dosageUnit: string) {
    return this.repository
      .searchMedications({
        text: query,
        form: selectedForm || undefined,
        dosageAmount,
        dosageUnit: dosageAmount.trim() ? dosageUnit : undefined
      })
      .pipe(
        tap((medications) => this.mergeMedications(medications)),
        catchError(() => of([]))
      );
  }

  // Charge les pharmacies liees aux medicaments selectionnes.
  loadSearchResultPharmacies(radiusKm: number, onlyOpen: boolean): void {
    const { latitude, longitude } = this.resolveCoordinates();
    const effectiveRadiusKm = this.normalizeRequestedRadius(radiusKm, this.systemRulesState());

    this.repository
      .searchPharmacies({
        radiusKm: effectiveRadiusKm,
        onlyOpen,
        medicationIds: this.selectedMedicationsState(),
        patientLatitude: latitude,
        patientLongitude: longitude
      })
      .pipe(catchError(() => of([])))
      .subscribe((pharmacies) => this.searchResultPharmaciesState.set(pharmacies));
  }

  // Retourne les suggestions de recherche.
  searchSuggestions(query: string) {
    return this.dataService.searchSuggestions(this.medicationsState(), query);
  }

  // Retourne un medicament du cache.
  getMedicationById(id: string) {
    return this.medicationsState().find((medication) => medication.id === id);
  }

  // Retourne une pharmacie depuis les caches.
  getPharmacyById(id: string) {
    return (
      this.searchResultPharmaciesState().find((pharmacy) => pharmacy.id === id) ??
      this.pharmaciesState().find((pharmacy) => pharmacy.id === id)
    );
  }

  // Retourne une reservation du cache.
  getReservationById(reservationId: string): Reservation | undefined {
    return this.reservationsState().find((reservation) => reservation.id === reservationId);
  }

  // Retourne le nom d'une pharmacie.
  getPharmacyNameById(pharmacyId: string): string {
    return this.pharmaciesState().find((pharmacy) => pharmacy.id === pharmacyId)?.name ?? '';
  }

  // Retourne le nom d'un medicament.
  getMedicationNameById(medicationId: string): string {
    return this.medicationsState().find((medication) => medication.id === medicationId)?.name ?? '';
  }

  // Fusionne les medicaments dans le cache local.
  private mergeMedications(medications: ReadonlyArray<Medication>): void {
    if (medications.length === 0) {
      return;
    }

    const medicationsById = new Map(
      this.medicationsState().map((medication) => [medication.id, medication])
    );

    for (const medication of medications) {
      medicationsById.set(medication.id, medication);
    }

    this.medicationsState.set([...medicationsById.values()]);
  }

  // Ouvre le flux SSE des notifications patient.
  private connectNotificationStream(): void {
    if (this.notificationStreamSubscription || !this.authStorage.getToken()) {
      return;
    }

    this.notificationStreamSubscription = this.sseClient.connect<PatientNotificationStreamPayload>(
      this.notificationsStreamUrl,
      {
        onOpen: () => {
          this.refreshNotifications();
        },
        onMessage: (event) => this.handleNotificationStreamEvent(event),
        onError: () => {
          // La reconnexion est geree par le client SSE.
        }
      }
    );
  }

  // Ferme le flux SSE courant.
  private disconnectNotificationStream(): void {
    this.notificationStreamSubscription?.close();
    this.notificationStreamSubscription = null;
  }

  // Traite un evenement SSE de notification.
  private handleNotificationStreamEvent(
    event: AuthenticatedSseEvent<PatientNotificationStreamPayload>
  ): void {
    if (event.event === 'heartbeat' || event.event === 'connected') {
      return;
    }

    const payload = event.data;

    if (!payload?.notification) {
      return;
    }

    this.upsertNotification(toPatientNotificationFromApi(payload.notification));
  }

  // Insere ou remplace une notification dans le store local.
  private upsertNotification(notification: PatientNotification): void {
    this.notificationsState.update((current) => {
      const next = [notification, ...current.filter((item) => item.id !== notification.id)];

      return [...next].sort(
        (left, right) =>
          new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
      );
    });
  }

  // Recharge les notifications depuis l'API.
  private refreshNotifications(): void {
    this.repository
      .getNotifications()
      .pipe(catchError(() => of([])))
      .subscribe((notifications) => this.notificationsState.set(notifications));
  }

  // Recharge les pharmacies autour du patient.
  private refreshPharmacies(latitude: number, longitude: number): void {
    this.repository
      .searchPharmacies({
        radiusKm: this.maxSearchRadius(this.systemRulesState()),
        onlyOpen: false,
        patientLatitude: latitude,
        patientLongitude: longitude
      })
      .pipe(catchError(() => of([])))
      .subscribe((pharmacies) => this.pharmaciesState.set(pharmacies));
  }

  // Retourne les coordonnees courantes.
  private resolveCoordinates(): { latitude: number; longitude: number } {
    const profile = this.profileState();

    return {
      latitude: profile?.latitude ?? DEFAULT_PATIENT_LATITUDE,
      longitude: profile?.longitude ?? DEFAULT_PATIENT_LONGITUDE
    };
  }

  // Retourne le rayon par defaut borne par les regles.
  private defaultSearchRadius(systemRules: PatientSystemRules): number {
    return this.clampRadiusValue(DEFAULT_PATIENT_RADIUS_KM, systemRules);
  }

  // Retourne le rayon max borne des regles.
  private maxSearchRadius(systemRules: PatientSystemRules): number {
    return this.clampRadiusValue(systemRules.maxRayonKm, systemRules);
  }

  // Borne le rayon recu entre le min et le max autorises.
  private normalizeRequestedRadius(radiusKm: number, systemRules: PatientSystemRules): number {
    if (!Number.isFinite(radiusKm)) {
      return this.defaultSearchRadius(systemRules);
    }

    return this.clampRadiusValue(radiusKm, systemRules);
  }

  // Applique la borne min/max des regles systeme.
  private clampRadiusValue(radiusKm: number, systemRules: PatientSystemRules): number {
    const min = systemRules.minRayonKm;
    const max = Math.max(systemRules.minRayonKm, systemRules.maxRayonKm);

    return Math.max(min, Math.min(max, radiusKm));
  }

  // Relit les medicaments selectionnes depuis la session.
  private readSelectedMedications(): ReadonlyArray<string> {
    const raw = sessionStorage.getItem(SELECTED_MEDICATIONS_STORAGE_KEY);

    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [];
    } catch {
      return [];
    }
  }

  // Relit la derniere requete de recherche.
  private readSearchQuery(): string {
    return sessionStorage.getItem(SEARCH_QUERY_STORAGE_KEY) ?? '';
  }

  // Resolve un message d'erreur lisible.
  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim()) {
      return error.message;
    }

    return 'Impossible de charger les donnees du patient.';
  }
}
