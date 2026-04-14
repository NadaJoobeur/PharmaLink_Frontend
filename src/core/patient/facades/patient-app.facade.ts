import { Injectable, computed, inject, signal } from '@angular/core';

import { PatientDataService } from '../services/patient-data.service';
import { PatientNotification } from '../models/notification.model';
import { Reservation, ReservationStatus } from '../models/reservation.model';
import { PatientRepository } from '../repositories/patient.repository';

@Injectable({ providedIn: 'root' })
export class PatientAppFacade {
  private readonly repository = inject(PatientRepository);
  private readonly dataService = inject(PatientDataService);

  readonly userName = this.dataService.patientName;
  readonly medications = this.dataService.medications;
  readonly pharmacies = this.dataService.pharmacies;
  readonly formFilters = this.dataService.formFilters;
  readonly dosageUnits = this.dataService.dosageUnits;

  private readonly reservationsState = signal<ReadonlyArray<Reservation>>(
    this.repository.getInitialReservations()
  );
  private readonly notificationsState = signal<ReadonlyArray<PatientNotification>>(
    this.repository.getInitialNotifications()
  );
  private readonly selectedMedicationsState = signal<ReadonlyArray<string>>([]);
  private readonly searchQueryState = signal<string>('');
  private readonly hasScannedOrdonnanceState = signal<boolean>(false);

  readonly reservations = computed(() => this.reservationsState());
  readonly notifications = computed(() => this.notificationsState());
  readonly selectedMedications = computed(() => this.selectedMedicationsState());
  readonly searchQuery = computed(() => this.searchQueryState());
  readonly hasScannedOrdonnance = computed(() => this.hasScannedOrdonnanceState());
  readonly unreadCount = computed(() => this.notificationsState().filter((notification) => !notification.read).length);

  readonly activeReservations = computed(() =>
    this.reservationsState().filter(
      (reservation) => reservation.status === 'pending' || reservation.status === 'confirmed'
    )
  );

  setSelectedMedications(medicationIds: ReadonlyArray<string>): void {
    this.selectedMedicationsState.set([...medicationIds]);
  }

  setSearchQuery(query: string): void {
    this.searchQueryState.set(query);
  }

  setHasScannedOrdonnance(value: boolean): void {
    this.hasScannedOrdonnanceState.set(value);
  }

  addReservation(reservation: Reservation): void {
    this.reservationsState.update((current) => [reservation, ...current]);

    const notification: PatientNotification = {
      id: `notif-${Date.now()}`,
      title: 'R\u00e9servation envoy\u00e9e',
      message: 'Votre r\u00e9servation est en attente de validation par la pharmacie.',
      time: "A l'instant",
      read: false,
      type: 'info',
      reservationId: reservation.id
    };

    this.notificationsState.update((current) => [notification, ...current]);
  }

  updateReservationStatus(reservationId: string, status: ReservationStatus): void {
    this.reservationsState.update((current) =>
      current.map((reservation) =>
        reservation.id === reservationId
          ? {
              ...reservation,
              status,
              statusHistory: [
                ...reservation.statusHistory,
                { status, date: new Date().toISOString() }
              ]
            }
          : reservation
      )
    );
  }

  markNotificationRead(notificationId: string): void {
    this.notificationsState.update((current) =>
      current.map((notification) =>
        notification.id === notificationId ? { ...notification, read: true } : notification
      )
    );
  }

  getReservationById(reservationId: string): Reservation | undefined {
    return this.reservationsState().find((reservation) => reservation.id === reservationId);
  }

  getPharmacyNameById(pharmacyId: string): string {
    return this.pharmacies.find((pharmacy) => pharmacy.id === pharmacyId)?.name ?? '';
  }

  getMedicationNameById(medicationId: string): string {
    return this.medications.find((medication) => medication.id === medicationId)?.name ?? '';
  }

  searchMedications(
    query: string,
    selectedForm: string,
    dosageAmount: string,
    dosageUnit: string
  ) {
    return this.dataService.searchMedications(query, selectedForm, dosageAmount, dosageUnit);
  }

  searchSuggestions(query: string) {
    return this.dataService.searchSuggestions(query);
  }

  getMedicationById(id: string) {
    return this.dataService.getMedicationById(id);
  }

  getPharmacyById(id: string) {
    return this.dataService.getPharmacyById(id);
  }
}
