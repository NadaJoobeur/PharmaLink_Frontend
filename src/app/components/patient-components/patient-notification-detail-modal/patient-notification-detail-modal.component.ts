import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';

import {
  AdminReclamation,
  ADMIN_RECLAMATION_STATUS_LABELS
} from '../../../../core/admin/models/reclamation-management.model';
import { PatientNotification } from '../../../../core/patient/models/notification.model';
import { PatientRepository } from '../../../../core/patient/repositories/patient.repository';
import { Reservation, ReservationStatus } from '../../../../core/patient/models/reservation.model';
import { PatientReclamationService } from '../../../../core/patient/services/patient-reclamation.service';

interface LoadState<T> {
  readonly loading: boolean;
  readonly data: T | null;
}

@Component({
  selector: 'app-patient-notification-detail-modal',
  standalone: true,
  templateUrl: './patient-notification-detail-modal.component.html',
  styleUrl: './patient-notification-detail-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientNotificationDetailModalComponent {
  private readonly router = inject(Router);
  private readonly patientRepository = inject(PatientRepository);
  private readonly reclamationService = inject(PatientReclamationService);

  readonly visible = input.required<boolean>();
  readonly notification = input<PatientNotification | null>(null);
  readonly closed = output<void>();
  readonly deleted = output<string>();

  readonly notificationKind = computed(() => this.notification()?.kind ?? 'generic');

  private readonly reservationId = computed(() => this.notification()?.reservationId ?? null);
  private readonly reclamationId = computed(() => this.notification()?.reclamationId ?? null);

  protected readonly reservationState = toSignal(
    toObservable(this.reservationId).pipe(
      switchMap((reservationId) =>
        reservationId
          ? this.patientRepository.getReservationById(reservationId).pipe(
              map((data) => ({ loading: false, data }) as LoadState<Reservation>),
              startWith({ loading: true, data: null } as LoadState<Reservation>),
              catchError(() => of({ loading: false, data: null } as LoadState<Reservation>))
            )
          : of({ loading: false, data: null } as LoadState<Reservation>)
      )
    ),
    { initialValue: { loading: false, data: null } as LoadState<Reservation> }
  );

  protected readonly reclamationState = toSignal(
    toObservable(this.reclamationId).pipe(
      switchMap((reclamationId) =>
        reclamationId
          ? this.reclamationService.getReclamations().pipe(
              map((items) => items.find((item) => item.id === reclamationId) ?? null),
              map((data) => ({ loading: false, data }) as LoadState<AdminReclamation>),
              startWith({ loading: true, data: null } as LoadState<AdminReclamation>),
              catchError(() => of({ loading: false, data: null } as LoadState<AdminReclamation>))
            )
          : of({ loading: false, data: null } as LoadState<AdminReclamation>)
      )
    ),
    { initialValue: { loading: false, data: null } as LoadState<AdminReclamation> }
  );

  close(): void {
    this.closed.emit();
  }

  onDelete(): void {
    const notification = this.notification();
    if (!notification) {
      return;
    }

    this.deleted.emit(notification.id);
  }

  goToReservation(): void {
    const reservationId = this.notification()?.reservationId;
    if (!reservationId) {
      return;
    }

    this.closed.emit();
    void this.router.navigate(['/patient/reservation', reservationId]);
  }

  goToReclamation(): void {
    const reclamationId = this.notification()?.reclamationId;

    this.closed.emit();

    void this.router.navigate(['/patient/submit-claim'], {
      queryParams: reclamationId
        ? { history: 'open', highlight: reclamationId }
        : { history: 'open' }
    });
  }

  formatDate(value: string | null | undefined): string {
    if (!value) {
      return '';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  reservationStatusLabel(status: ReservationStatus): string {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'confirmed':
        return 'Confirmée';
      case 'refused':
        return 'Refusée';
      case 'cancelled':
        return 'Annulée';
      case 'expired':
        return 'Expirée';
      case 'retrieved':
        return 'Récupérée';
      default:
        return status;
    }
  }

  reservationStatusTone(status: ReservationStatus): { background: string; color: string } {
    switch (status) {
      case 'pending':
        return { background: '#FEF3C7', color: '#B45309' };
      case 'confirmed':
        return { background: '#DCFCE7', color: '#166534' };
      case 'refused':
        return { background: '#FEE2E2', color: '#B91C1C' };
      case 'cancelled':
        return { background: '#F3F4F6', color: '#4B5563' };
      case 'expired':
        return { background: '#FEE2E2', color: '#B91C1C' };
      case 'retrieved':
        return { background: '#CCFBF1', color: '#0F766E' };
      default:
        return { background: '#F3F4F6', color: '#4B5563' };
    }
  }

  reclamationStatusLabel(status: AdminReclamation['status']): string {
    return ADMIN_RECLAMATION_STATUS_LABELS[status];
  }

  reclamationStatusTone(status: AdminReclamation['status']): { background: string; color: string } {
    switch (status) {
      case 'nouvelle':
        return { background: '#FEF3C7', color: '#B45309' };
      case 'en_cours':
        return { background: '#DBEAFE', color: '#1D4ED8' };
      case 'traitee':
        return { background: '#DCFCE7', color: '#166534' };
      default:
        return { background: '#F3F4F6', color: '#4B5563' };
    }
  }

  kindLabel(): string {
    switch (this.notificationKind()) {
      case 'reservation':
        return 'Réservation';
      case 'reclamation':
        return 'Réclamation';
      default:
        return 'Notification';
    }
  }
}
