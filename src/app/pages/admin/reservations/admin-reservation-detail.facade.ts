import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';

import { RefusalFormValue } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/refuse-reservation-modal/refuse-reservation-modal.component';
import { TimelineEvent } from '../../../../models/timeline-event.model';
import { ReservationStatus } from '../../../../models/reservation.model';
import { StockAlertItem } from '../../../../models/stock-alerts.model';
import { MedicationManagementService } from '../../../../core/admin/services/medication-management.service';
import { ReservationManagementService } from '../../../../core/admin/services/reservation-management.service';
import { AdminReservationRecord } from '../../../../core/admin/models/reservation-management.model';

@Injectable()
export class AdminReservationDetailFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly reservationService = inject(ReservationManagementService);
  private readonly medicationService = inject(MedicationManagementService);

  private readonly reservationState = signal<AdminReservationRecord | null>(null);
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly actionDoneState = signal<boolean>(false);
  private readonly showConfirmState = signal<boolean>(false);
  private readonly showRefuseState = signal<boolean>(false);
  private readonly stockItemsState = signal<StockAlertItem[]>([]);

  readonly reservation = computed(() => this.reservationState());
  readonly isLoading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());
  readonly actionDone = computed(() => this.actionDoneState());
  readonly showConfirm = computed(() => this.showConfirmState());
  readonly showRefuse = computed(() => this.showRefuseState());
  readonly stockItems = computed(() => this.stockItemsState());

  readonly status = computed(() => this.reservationState()?.status ?? null);

  readonly timeline = computed((): TimelineEvent[] => {
    const reservation = this.reservationState();

    if (!reservation) {
      return [];
    }

    const timeline: TimelineEvent[] = [
      { label: 'Réservation créée', time: this.formatDate(reservation.createdAt), status: 'done', type: 'cree' }
    ];

    if (reservation.confirmedAt) {
      timeline.push({
        label:  'Réservation confirmée',
        time:   this.formatDate(reservation.confirmedAt),
        status: 'done',
        type:   'confirme',
      });
    }

    // Confirmee mais pas encore recuperee : patient attendu, pulse bleu.
    if (reservation.status === ReservationStatus.Confirmee) {
      timeline.push({
        label:  'En attente de récupération',
        time:   'En cours',
        status: 'current',
        type:   'confirme_actif',
      });
    }

    if (reservation.status === ReservationStatus.Recuperee) {
      timeline.push({
        label:  'Récupérée par le patient',
        time:   this.formatDate(reservation.updatedAt),
        status: 'done',
        type:   'recupere',
      });
    }

    if (reservation.status === ReservationStatus.Refusee) {
      timeline.push({
        label:  'Réservation refusée',
        time:   this.formatDate(reservation.updatedAt),
        status: 'done',
        type:   'refuse',
      });
    }

    if (reservation.status === ReservationStatus.Annulee) {
      timeline.push({
        label:  'Réservation annulée',
        time:   this.formatDate(reservation.updatedAt),
        status: 'done',
        type:   'annule',
      });
    }

    if (reservation.status === ReservationStatus.Expiree) {
      timeline.push({
        label:  'Réservation expirée',
        time:   this.formatDate(reservation.updatedAt),
        status: 'done',
        type:   'expire',
      });
    }

    if (reservation.status === ReservationStatus.EnAttente) {
      timeline.push({
        label:  'En attente de traitement',
        time:   'En cours',
        status: 'current',
        type:   'en_attente',
      });
    }

    return timeline;
  });

  readonly expiresAt = computed(() => {
    const reservation = this.reservationState();

    if (!reservation) {
      return null;
    }

    if (
      reservation.status !== ReservationStatus.Confirmee &&
      reservation.status !== ReservationStatus.Recuperee
    ) {
      return null;
    }

    return reservation.expiresAt;
  });

  loadReservation(id: string): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    forkJoin({
      reservation: this.reservationService.getReservationById(id),
      medications: this.medicationService.getMedications()
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ reservation, medications }) => {
        this.loadingState.set(false);

        if (!reservation) {
          this.errorState.set('Cette reservation est introuvable.');
          this.reservationState.set(null);
          return;
        }

        this.reservationState.set(reservation);
        this.stockItemsState.set(
          medications.map((medication) => ({
            id: medication.id,
            name: medication.name,
            dosage: medication.dosage,
            dci: medication.dci,
            forme: medication.forme,
            laboratoire: medication.laboratoire,
            quantity: medication.quantity,
            threshold: medication.threshold,
            price: medication.price,
            stockLevel: medication.stockLevel
          }))
        );
      });
  }

  openConfirmModal(): void {
    this.showConfirmState.set(true);
  }

  closeConfirmModal(): void {
    this.showConfirmState.set(false);
  }

  openRefuseModal(): void {
    this.showRefuseState.set(true);
  }

  closeRefuseModal(): void {
    this.showRefuseState.set(false);
  }

  accept(): void {
    this.updateStatus(ReservationStatus.Confirmee);
    this.showConfirmState.set(false);
  }

  refuse(value: RefusalFormValue): void {
    const reason = value.selectedReason || value.customMessage;
    this.updateStatus(ReservationStatus.Refusee, reason);
    this.showRefuseState.set(false);
  }

  markPickedUp(): void {
    this.updateStatus(ReservationStatus.Recuperee);
  }

  navigateBack(): void {
    this.router.navigate(['/admin/reservations']);
  }

  navigateToMedications(): void {
    this.router.navigate(['/admin/medications']);
  }

  private updateStatus(status: ReservationStatus, refusalReason?: string): void {
    const reservation = this.reservationState();

    if (!reservation) {
      return;
    }

    this.loadingState.set(true);
    this.errorState.set(null);

    this.reservationService
      .updateReservationStatus(reservation.id, status, refusalReason)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updatedReservation) => {
        this.loadingState.set(false);

        if (!updatedReservation) {
          this.errorState.set('Impossible de mettre a jour le statut de la reservation.');
          return;
        }

        this.reservationState.set(updatedReservation);
        this.actionDoneState.set(true);
      });
  }

  private formatDate(isoDate: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(isoDate));
  }
}