import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, forkJoin, map, of, switchMap, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthStorageService } from '../../auth/services/auth-storage.service';
import {
  AuthenticatedSseClientService,
  AuthenticatedSseEvent,
  AuthenticatedSseSubscription,
} from '../../auth/services/authenticated-sse-client.service';
import { AppVisibilityService } from '../../utils/services/app-visibility.service';
import { Medication } from '../models/medication.model';
import {
  PatientNotification,
  PatientNotificationStreamPayload,
  toPatientNotificationFromApi,
} from '../models/notification.model';
import { Pharmacy } from '../models/pharmacy.model';
import {
  DEFAULT_PATIENT_SYSTEM_RULES,
  PatientSystemRules,
} from '../models/patient-system-rules.model';
import {
  Reservation,
  ReservationMedication,
  ReservationStatus,
} from '../models/reservation.model';
import {
  CreateReservationPayload,
  PatientProfile,
  PatientRepository,
  UpdatePatientProfilePayload,
  UploadOrdonnanceResult,
} from '../repositories/patient.repository';
import { PatientSystemRulesRepository } from '../repositories/patient-system-rules.repository';
import { PatientDataService } from '../services/patient-data.service';

const DEFAULT_PATIENT_LATITUDE = 36.8065;
const DEFAULT_PATIENT_LONGITUDE = 10.1815;
const DEFAULT_PATIENT_RADIUS_KM = 5;
const SELECTED_MEDICATIONS_STORAGE_KEY = 'patient.selectedMedications';
const SELECTED_SCAN_MEDICATION_LABELS_STORAGE_KEY =
  'patient.selectedScanMedicationLabels';
const SELECTED_MEDICATION_QUANTITIES_STORAGE_KEY =
  'patient.selectedMedicationQuantities';
const SEARCH_QUERY_STORAGE_KEY = 'patient.searchQuery';
const PATIENT_PROFILE_STORAGE_KEY = 'patient.profile';
type OrdonnanceAttachmentSource = 'scanned' | 'uploaded';

export interface SignalementContext {
  readonly nom: string;
  readonly nomMedicamentLibre?: string;
  readonly medicamentId?: number;
  readonly formePharmaceutique?: string;
  readonly dose?: string;
  readonly unite?: string;
  readonly source: 'search' | 'search-results' | 'scan';
}

@Injectable({ providedIn: 'root' })
export class PatientAppFacade {
  private readonly repository = inject(PatientRepository);
  private readonly systemRulesRepository = inject(PatientSystemRulesRepository);
  private readonly authStorage = inject(AuthStorageService);
  private readonly dataService = inject(PatientDataService);
  private readonly sseClient = inject(AuthenticatedSseClientService);
  private readonly appVisibility = inject(AppVisibilityService);

  private readonly profileState = signal<PatientProfile | null>(
    this.readCachedProfile()
  );
  private readonly medicationsState = signal<ReadonlyArray<Medication>>([]);
  private readonly pharmaciesState = signal<ReadonlyArray<Pharmacy>>([]);
  private readonly searchResultPharmaciesState = signal<ReadonlyArray<Pharmacy>>(
    []
  );
  private readonly reservationsState = signal<ReadonlyArray<Reservation>>([]);
  private readonly notificationsState = signal<ReadonlyArray<PatientNotification>>(
    []
  );
  private readonly systemRulesState = signal<PatientSystemRules>(
    DEFAULT_PATIENT_SYSTEM_RULES
  );

  private readonly selectedMedicationsState = signal<ReadonlyArray<string>>(
    this.readSelectedMedications()
  );
  private readonly selectedScanMedicationLabelsState = signal<ReadonlyArray<string>>(
    this.readSelectedScanMedicationLabels()
  );
  private readonly selectedMedicationQuantitiesState = signal<
    ReadonlyArray<ReservationMedication>
  >(this.readSelectedMedicationQuantities());
  private readonly searchQueryState = signal<string>(this.readSearchQuery());
  private readonly ordonnanceAttachmentState = signal<{
    readonly attached: boolean;
    readonly ordonnanceId: string | null;
    readonly imageUrl: string | null;
    readonly source: OrdonnanceAttachmentSource | null;
  }>({
    attached: false,
    ordonnanceId: null,
    imageUrl: null,
    source: null,
  });

  private readonly signalementContextState = signal<SignalementContext | null>(null);
  readonly signalementContext = this.signalementContextState.asReadonly();

  private readonly isInitializingState = signal(false);
  private readonly isInitializedState = signal(false);
  private readonly loadErrorState = signal<string | null>(null);

  private notificationStreamSubscription: AuthenticatedSseSubscription | null =
    null;
  private readonly notificationsStreamUrl = `${environment.apiBaseUrl}/api/notifications/stream`;

  readonly formFilters = this.dataService.formFilters;
  readonly dosageUnits = this.dataService.dosageUnits;

  readonly profile = computed(() => this.profileState());
  readonly reservations = computed(() => this.reservationsState());
  readonly notifications = computed(() => this.notificationsState());
  readonly selectedMedications = computed(() => this.selectedMedicationsState());
  readonly selectedScanMedicationLabels = computed(() =>
    this.selectedScanMedicationLabelsState()
  );
  readonly selectedMedicationQuantities = computed(() =>
    this.selectedMedicationQuantitiesState()
  );
  readonly searchQuery = computed(() => this.searchQueryState());
  readonly hasAttachedOrdonnance = computed(
    () =>
      this.ordonnanceAttachmentState().attached &&
      Boolean(this.ordonnanceAttachmentState().imageUrl)
  );
  readonly hasScannedOrdonnance = computed(
    () =>
      this.hasAttachedOrdonnance() &&
      this.ordonnanceAttachmentState().source === 'scanned'
  );
  readonly hasUploadedOrdonnance = computed(
    () =>
      this.hasAttachedOrdonnance() &&
      this.ordonnanceAttachmentState().source === 'uploaded'
  );
  readonly ordonnanceId = computed(
    () => this.ordonnanceAttachmentState().ordonnanceId
  );
  readonly ordonnanceImageUrl = computed(
    () => this.ordonnanceAttachmentState().imageUrl
  );
  readonly ordonnanceAttachmentSource = computed(
    () => this.ordonnanceAttachmentState().source
  );
  readonly unreadCount = computed(
    () =>
      this.notificationsState().filter((notification) => !notification.read)
        .length
  );
  readonly isInitializing = computed(() => this.isInitializingState());
  readonly isInitialized = computed(() => this.isInitializedState());
  readonly loadError = computed(() => this.loadErrorState());
  readonly systemRules = computed(() => this.systemRulesState());
  readonly isAppVisible = computed(() => this.appVisibility.isAppVisible());
  readonly isAppHidden = computed(() => this.appVisibility.isAppHidden());

  readonly activeReservations = computed(() =>
    this.reservationsState().filter(
      (reservation) =>
        reservation.status === 'pending' || reservation.status === 'confirmed'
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
    return (
      this.profileState()?.email ?? this.authStorage.getCurrentUser()?.email ?? ''
    );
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

  initialize(forceReload = false): void {
    const connectedEmail =
      this.authStorage.getCurrentUser()?.email?.trim().toLowerCase() ?? '';
    const loadedProfileEmail =
      this.profileState()?.email?.trim().toLowerCase() ?? '';
    const userChanged =
      Boolean(connectedEmail) &&
      Boolean(loadedProfileEmail) &&
      connectedEmail !== loadedProfileEmail;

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
        tap((profile) => {
          this.profileState.set(profile);
          this.writeCachedProfile(profile);
        }),
        switchMap((profile) =>
          this.systemRulesRepository.getRules().pipe(
            catchError(() => of(DEFAULT_PATIENT_SYSTEM_RULES)),
            switchMap((systemRules) => {
              this.systemRulesState.set(systemRules);

              const latitude = profile.latitude ?? DEFAULT_PATIENT_LATITUDE;
              const longitude = profile.longitude ?? DEFAULT_PATIENT_LONGITUDE;

              return forkJoin({
                medications: this.repository
                  .searchMedications()
                  .pipe(catchError(() => of([]))),
                pharmacies: this.repository
                  .searchPharmacies({
                    radiusKm: this.maxSearchRadius(systemRules),
                    onlyOpen: false,
                    patientLatitude: latitude,
                    patientLongitude: longitude,
                  })
                  .pipe(catchError(() => of([]))),
                reservations: this.repository
                  .getReservations()
                  .pipe(catchError(() => of([]))),
                notifications: this.repository
                  .getNotifications()
                  .pipe(catchError(() => of([]))),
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
            notifications: [] as ReadonlyArray<PatientNotification>,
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
    this.selectedScanMedicationLabelsState.set([]);
    this.selectedMedicationQuantitiesState.set([]);
    this.searchQueryState.set('');
    this.ordonnanceAttachmentState.set({
      attached: false,
      ordonnanceId: null,
      imageUrl: null,
      source: null,
    });
    this.isInitializingState.set(false);
    this.isInitializedState.set(false);
    this.loadErrorState.set(null);
    sessionStorage.removeItem(PATIENT_PROFILE_STORAGE_KEY);
    sessionStorage.removeItem(SELECTED_MEDICATIONS_STORAGE_KEY);
    sessionStorage.removeItem(SELECTED_SCAN_MEDICATION_LABELS_STORAGE_KEY);
    sessionStorage.removeItem(SELECTED_MEDICATION_QUANTITIES_STORAGE_KEY);
    sessionStorage.removeItem(SEARCH_QUERY_STORAGE_KEY);
  }

  setSelectedMedications(medicationIds: ReadonlyArray<string>): void {
    this.clearSelectedScanMedicationLabels();

    const normalized = this.normalizeSelectedMedicationIds(medicationIds);
    const previousQuantities = new Map(
      this.selectedMedicationQuantitiesState().map((medication) => [
        medication.medicationId,
        medication.quantity,
      ])
    );
    const normalizedQuantities = normalized.map((medicationId) => ({
      medicationId,
      quantity: previousQuantities.get(medicationId) ?? 1,
    }));

    this.writeSelectedMedicationState(normalized, normalizedQuantities);
  }

  setSelectedMedicationQuantities(
    medications: ReadonlyArray<ReservationMedication>
  ): void {
    this.clearSelectedScanMedicationLabels();

    const normalizedQuantities =
      this.normalizeSelectedMedicationQuantities(medications);
    const normalizedIds = normalizedQuantities.map(
      (medication) => medication.medicationId
    );

    this.writeSelectedMedicationState(normalizedIds, normalizedQuantities);
  }

  setSelectedScanMedicationLabels(labels: ReadonlyArray<string>): void {
    const normalized = [
      ...new Set(
        labels
          .map((value) => value.trim())
          .filter((value) => value.length > 0)
      ),
    ];

    this.selectedScanMedicationLabelsState.set(normalized);
    sessionStorage.setItem(
      SELECTED_SCAN_MEDICATION_LABELS_STORAGE_KEY,
      JSON.stringify(normalized)
    );
  }

  clearSelectedScanMedicationLabels(): void {
    this.selectedScanMedicationLabelsState.set([]);
    sessionStorage.removeItem(SELECTED_SCAN_MEDICATION_LABELS_STORAGE_KEY);
  }

  getSelectedMedicationQuantity(medicationId: string): number {
    return (
      this.selectedMedicationQuantitiesState().find(
        (medication) => medication.medicationId === medicationId
      )?.quantity ?? 1
    );
  }

  setSearchQuery(query: string): void {
    this.searchQueryState.set(query);
    sessionStorage.setItem(SEARCH_QUERY_STORAGE_KEY, query);
  }

  setHasScannedOrdonnance(
    value: boolean,
    ordonnanceImageUrl: string | null = null,
    ordonnanceId: string | null = null
  ): void {
    if (!value || !ordonnanceImageUrl) {
      this.clearOrdonnanceAttachment();
      return;
    }

    this.ordonnanceAttachmentState.set({
      attached: true,
      ordonnanceId,
      imageUrl: ordonnanceImageUrl,
      source: 'scanned',
    });
  }

  extractOrdonnanceFromFile(file: File) {
    return this.repository.extractOrdonnanceFromFile(file);
  }

  uploadOrdonnanceImage(file: File) {
    return this.repository.uploadOrdonnanceImage(file);
  }

  setUploadedOrdonnance(result: UploadOrdonnanceResult | null): void {
    if (!result?.ordonnanceImageUrl) {
      this.clearOrdonnanceAttachment();
      return;
    }

    this.ordonnanceAttachmentState.set({
      attached: true,
      ordonnanceId: result.ordonnanceId ?? null,
      imageUrl: result.ordonnanceImageUrl,
      source: 'uploaded',
    });
  }

  clearOrdonnanceAttachment(): void {
    this.ordonnanceAttachmentState.set({
      attached: false,
      ordonnanceId: null,
      imageUrl: null,
      source: null,
    });
  }

  createReservation(
    pharmacyId: string,
    medications: ReadonlyArray<ReservationMedication>
  ) {
    if (medications.length === 0) {
      return of<Reservation | null>(null);
    }

    const ordonnanceContext = this.ordonnanceAttachmentState();

    const payload: CreateReservationPayload = {
      pharmacyId,
      hasOrdonnance:
        ordonnanceContext.attached && Boolean(ordonnanceContext.imageUrl),
      ordonnanceId: ordonnanceContext.attached
        ? ordonnanceContext.ordonnanceId
        : null,
      ordonnanceImageUrl: ordonnanceContext.attached
        ? ordonnanceContext.imageUrl
        : null,
      medicaments: medications,
    };

    return this.repository.createReservation(payload).pipe(
      tap((reservation) => {
        this.reservationsState.update((current) => [reservation, ...current]);
        this.clearOrdonnanceAttachment();
        this.refreshNotifications();
      }),
      map((reservation) => reservation as Reservation | null),
      catchError(() => of<Reservation | null>(null))
    );
  }

  updateReservationStatus(
    reservationId: string,
    status: ReservationStatus
  ): void {
    this.repository
      .updateReservationStatus(reservationId, status)
      .pipe(catchError(() => of(null)))
      .subscribe((reservation) => {
        if (!reservation) {
          return;
        }

        this.reservationsState.update((current) =>
          current.map((item) =>
            item.id === reservation.id ? reservation : item
          )
        );
        this.refreshNotifications();
      });
  }

  markNotificationRead(notificationId: string): void {
    this.notificationsState.update((current) =>
      current.map((notification) =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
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
          current.map((item) =>
            item.id === notification.id ? notification : item
          )
        );
      });
  }

  markNotificationUnread(notificationId: string): void {
    this.notificationsState.update((current) =>
      current.map((notification) =>
        notification.id === notificationId
          ? { ...notification, read: false }
          : notification
      )
    );

    this.repository
      .markNotificationUnread(notificationId)
      .pipe(catchError(() => of(null)))
      .subscribe((notification) => {
        if (!notification) {
          return;
        }

        this.notificationsState.update((current) =>
          current.map((item) =>
            item.id === notification.id ? notification : item
          )
        );
      });
  }

  toggleNotificationReadState(notificationId: string): void {
    const target = this.notificationsState().find(
      (notification) => notification.id === notificationId
    );

    if (!target) {
      return;
    }

    if (target.read) {
      this.markNotificationUnread(notificationId);
      return;
    }

    this.markNotificationRead(notificationId);
  }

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

  saveProfile(payload: UpdatePatientProfilePayload) {
    return this.repository.updateProfile(payload).pipe(
      tap((profile) => {
        this.profileState.set(profile);
        this.writeCachedProfile(profile);
      }),
      map((profile) => profile as PatientProfile | null),
      catchError(() => of<PatientProfile | null>(null))
    );
  }

  updateLocation(latitude: number, longitude: number) {
    return this.repository.updateLocation(latitude, longitude).pipe(
      tap((profile) => {
        this.profileState.set(profile);
        this.writeCachedProfile(profile);
        this.refreshPharmacies(
          profile.latitude ?? latitude,
          profile.longitude ?? longitude
        );
      }),
      map(() => true),
      catchError(() => of(false))
    );
  }

  searchMedications(
    query: string,
    selectedForm: string,
    dosageAmount: string,
    dosageUnit: string
  ) {
    return this.repository
      .searchMedications({
        text: query,
        form: selectedForm || undefined,
        dosageAmount,
        dosageUnit: dosageAmount.trim() ? dosageUnit : undefined,
      })
      .pipe(
        tap((medications) => this.mergeMedications(medications)),
        catchError(() => of([]))
      );
  }

  loadSearchResultPharmacies(radiusKm: number, onlyOpen: boolean): void {
    const { latitude, longitude } = this.resolveCoordinates();
    const effectiveRadiusKm = this.normalizeRequestedRadius(
      radiusKm,
      this.systemRulesState()
    );

    this.repository
      .searchPharmacies({
        radiusKm: effectiveRadiusKm,
        onlyOpen,
        medicationIds: this.selectedMedicationsState(),
        patientLatitude: latitude,
        patientLongitude: longitude,
      })
      .pipe(catchError(() => of([])))
      .subscribe((pharmacies) => this.searchResultPharmaciesState.set(pharmacies));
  }

  loadScanSearchResultPharmacies(radiusKm: number, onlyOpen: boolean): void {
    const { latitude, longitude } = this.resolveCoordinates();
    const effectiveRadiusKm = this.normalizeRequestedRadius(
      radiusKm,
      this.systemRulesState()
    );
    const medicationLabels = this.selectedScanMedicationLabelsState();

    if (medicationLabels.length === 0) {
      this.searchResultPharmaciesState.set([]);
      return;
    }

    this.repository
      .searchPharmaciesFromScan({
        radiusKm: effectiveRadiusKm,
        onlyOpen,
        medicationLabels,
        patientLatitude: latitude,
        patientLongitude: longitude,
      })
      .pipe(catchError(() => of([])))
      .subscribe((pharmacies) => this.searchResultPharmaciesState.set(pharmacies));
  }

  searchSuggestions(query: string) {
    return this.dataService.searchSuggestions(this.medicationsState(), query);
  }

  getMedicationById(id: string) {
    return this.medicationsState().find((medication) => medication.id === id);
  }

  getPharmacyById(id: string) {
    return (
      this.searchResultPharmaciesState().find((pharmacy) => pharmacy.id === id) ??
      this.pharmaciesState().find((pharmacy) => pharmacy.id === id)
    );
  }

  getReservationById(reservationId: string): Reservation | undefined {
    return this.reservationsState().find(
      (reservation) => reservation.id === reservationId
    );
  }

  getPharmacyNameById(pharmacyId: string): string {
    return (
      this.pharmaciesState().find((pharmacy) => pharmacy.id === pharmacyId)
        ?.name ?? ''
    );
  }

  getMedicationNameById(medicationId: string): string {
    return (
      this.medicationsState().find(
        (medication) => medication.id === medicationId
      )?.name ?? ''
    );
  }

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

  private connectNotificationStream(): void {
    if (this.notificationStreamSubscription || !this.authStorage.getToken()) {
      return;
    }

    this.notificationStreamSubscription =
      this.sseClient.connect<PatientNotificationStreamPayload>(
        this.notificationsStreamUrl,
        {
          onOpen: () => {
            this.refreshNotifications();
          },
          onMessage: (event) => this.handleNotificationStreamEvent(event),
          onError: () => {
            // La reconnexion est geree par le client SSE.
          },
        }
      );
  }

  private disconnectNotificationStream(): void {
    this.notificationStreamSubscription?.close();
    this.notificationStreamSubscription = null;
  }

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

  private upsertNotification(notification: PatientNotification): void {
    this.notificationsState.update((current) => {
      const next = [
        notification,
        ...current.filter((item) => item.id !== notification.id),
      ];

      return [...next].sort(
        (left, right) =>
          new Date(right.createdAt).getTime() -
          new Date(left.createdAt).getTime()
      );
    });
  }

  private refreshNotifications(): void {
    this.repository
      .getNotifications()
      .pipe(catchError(() => of([])))
      .subscribe((notifications) => this.notificationsState.set(notifications));
  }

  private refreshPharmacies(latitude: number, longitude: number): void {
    this.repository
      .searchPharmacies({
        radiusKm: this.maxSearchRadius(this.systemRulesState()),
        onlyOpen: false,
        patientLatitude: latitude,
        patientLongitude: longitude,
      })
      .pipe(catchError(() => of([])))
      .subscribe((pharmacies) => this.pharmaciesState.set(pharmacies));
  }

  private resolveCoordinates(): { latitude: number; longitude: number } {
    const profile = this.profileState();

    return {
      latitude: profile?.latitude ?? DEFAULT_PATIENT_LATITUDE,
      longitude: profile?.longitude ?? DEFAULT_PATIENT_LONGITUDE,
    };
  }

  private defaultSearchRadius(systemRules: PatientSystemRules): number {
    return this.clampRadiusValue(DEFAULT_PATIENT_RADIUS_KM, systemRules);
  }

  private maxSearchRadius(systemRules: PatientSystemRules): number {
    return this.clampRadiusValue(systemRules.maxRayonKm, systemRules);
  }

  private normalizeRequestedRadius(
    radiusKm: number,
    systemRules: PatientSystemRules
  ): number {
    if (!Number.isFinite(radiusKm)) {
      return this.defaultSearchRadius(systemRules);
    }

    return this.clampRadiusValue(radiusKm, systemRules);
  }

  private clampRadiusValue(
    radiusKm: number,
    systemRules: PatientSystemRules
  ): number {
    const min = systemRules.minRayonKm;
    const max = Math.max(systemRules.minRayonKm, systemRules.maxRayonKm);

    return Math.max(min, Math.min(max, radiusKm));
  }

  private readSelectedMedications(): ReadonlyArray<string> {
    const raw = sessionStorage.getItem(SELECTED_MEDICATIONS_STORAGE_KEY);

    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((value): value is string => typeof value === 'string')
        : [];
    } catch {
      return [];
    }
  }

  private readSelectedScanMedicationLabels(): ReadonlyArray<string> {
    const raw = sessionStorage.getItem(SELECTED_SCAN_MEDICATION_LABELS_STORAGE_KEY);

    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((value): value is string => typeof value === 'string')
        : [];
    } catch {
      return [];
    }
  }

  private readSelectedMedicationQuantities(): ReadonlyArray<ReservationMedication> {
    const raw = sessionStorage.getItem(SELECTED_MEDICATION_QUANTITIES_STORAGE_KEY);

    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? this.normalizeSelectedMedicationQuantities(parsed)
        : [];
    } catch {
      return [];
    }
  }

  private normalizeSelectedMedicationIds(
    medicationIds: ReadonlyArray<string>
  ): ReadonlyArray<string> {
    return [
      ...new Set(
        medicationIds
          .map((value) => value.trim())
          .filter((value) => value.length > 0)
      ),
    ];
  }

  private normalizeSelectedMedicationQuantities(
    medications: ReadonlyArray<ReservationMedication>
  ): ReadonlyArray<ReservationMedication> {
    const normalizedById = new Map<string, ReservationMedication>();

    for (const medication of medications) {
      const medicationId = medication.medicationId.trim();
      const quantity = Math.floor(Number(medication.quantity));

      if (!medicationId || !Number.isFinite(quantity) || quantity <= 0) {
        continue;
      }

      if (!normalizedById.has(medicationId)) {
        normalizedById.set(medicationId, {
          medicationId,
          quantity,
        });
      }
    }

    return [...normalizedById.values()];
  }

  private writeSelectedMedicationState(
    medicationIds: ReadonlyArray<string>,
    medications: ReadonlyArray<ReservationMedication>
  ): void {
    this.selectedMedicationsState.set(medicationIds);
    this.selectedMedicationQuantitiesState.set(medications);
    sessionStorage.setItem(
      SELECTED_MEDICATIONS_STORAGE_KEY,
      JSON.stringify(medicationIds)
    );
    sessionStorage.setItem(
      SELECTED_MEDICATION_QUANTITIES_STORAGE_KEY,
      JSON.stringify(medications)
    );
  }

  private readSearchQuery(): string {
    return sessionStorage.getItem(SEARCH_QUERY_STORAGE_KEY) ?? '';
  }

  private readCachedProfile(): PatientProfile | null {
    const raw = sessionStorage.getItem(PATIENT_PROFILE_STORAGE_KEY);

    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<PatientProfile>;

      if (
        typeof parsed.firstName !== 'string' ||
        typeof parsed.lastName !== 'string' ||
        typeof parsed.email !== 'string' ||
        typeof parsed.phone !== 'string' ||
        typeof parsed.birthDate !== 'string' ||
        typeof parsed.buildingNumber !== 'string' ||
        typeof parsed.street !== 'string' ||
        typeof parsed.address !== 'string' ||
        typeof parsed.city !== 'string' ||
        typeof parsed.postalCode !== 'string'
      ) {
        return null;
      }

      return {
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        email: parsed.email,
        phone: parsed.phone,
        birthDate: parsed.birthDate,
        buildingNumber: parsed.buildingNumber,
        street: parsed.street,
        address: parsed.address,
        city: parsed.city,
        postalCode: parsed.postalCode,
        latitude: typeof parsed.latitude === 'number' ? parsed.latitude : null,
        longitude: typeof parsed.longitude === 'number' ? parsed.longitude : null
      };
    } catch {
      return null;
    }
  }

  private writeCachedProfile(profile: PatientProfile): void {
    sessionStorage.setItem(
      PATIENT_PROFILE_STORAGE_KEY,
      JSON.stringify(profile)
    );
  }

  setSignalementContext(context: SignalementContext): void {
    this.signalementContextState.set(context);
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim()) {
      return error.message;
    }

    return 'Impossible de charger les donnees du patient.';
  }
}