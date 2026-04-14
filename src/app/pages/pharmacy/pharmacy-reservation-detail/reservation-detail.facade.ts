import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, switchMap, tap } from 'rxjs';

import { Reservation, ReservationStatus } from '../../../../models/reservation.model';
import { TimelineEvent } from '../../../../models/timeline-event.model';
import { StockAlertItem } from '../../../../models/stock-alerts.model';
import { ReservationService, UpdateStatusPayload } from '../../../../services/reservation.service';
import { RefusalFormValue } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/refuse-reservation-modal/refuse-reservation-modal.component';

@Injectable()
export class ReservationDetailFacade {

  private readonly reservationService = inject(ReservationService);
  private readonly router             = inject(Router);

  // ── Signals privés ────────────────────────────────────────────────────────
  private readonly _reservation  = signal<Reservation | null>(null);
  private readonly _isLoading    = signal<boolean>(false);
  private readonly _error        = signal<string | null>(null);
  private readonly _actionDone   = signal<boolean>(false);
  private readonly _showConfirm  = signal<boolean>(false);
  private readonly _showRefuse   = signal<boolean>(false);

  // ── Signals publics (lecture seule pour la page) ──────────────────────────
  readonly reservation  = this._reservation.asReadonly();
  readonly isLoading    = this._isLoading.asReadonly();
  readonly error        = this._error.asReadonly();
  readonly actionDone   = this._actionDone.asReadonly();
  readonly showConfirm  = this._showConfirm.asReadonly();
  readonly showRefuse   = this._showRefuse.asReadonly();

  // ── Computed ──────────────────────────────────────────────────────────────
  readonly status = computed(() => this._reservation()?.status ?? null);

  readonly timeline = computed((): TimelineEvent[] => {
    const res = this._reservation();
    if (!res) return [];

    const events: TimelineEvent[] = [
      {
        label:  'Réservation créée',
        time:   this.formatDate(res.createdAt),
        status: 'done',
      },
    ];

    if (res.confirmedAt) {
      events.push({
        label:  'Réservation confirmée',
        time:   this.formatDate(res.confirmedAt),
        status: 'done',
      });
    }

    if (res.status === ReservationStatus.Recuperee) {
      events.push({
        label:  'Récupérée par le patient',
        time:   this.formatDate(res.updatedAt),
        status: 'done',
      });
    }

    if (res.status === ReservationStatus.Refusee) {
      events.push({
        label:  'Réservation refusée',
        time:   this.formatDate(res.updatedAt),
        status: 'done',
      });
    }

    if (res.status === ReservationStatus.EnAttente) {
      events.push({
        label:  'En attente de traitement',
        time:   'En cours',
        status: 'current',
      });
    }

    return events;
  });

  readonly expiresAt = computed((): string | null => {
    const res = this._reservation();
    if (!res) return null;
    if (
      res.status !== ReservationStatus.Confirmee &&
      res.status !== ReservationStatus.Recuperee
    ) return null;
    return res.expiresAt;
  });

  readonly stockItems = signal<StockAlertItem[]>([]);

  // ── Chargement ────────────────────────────────────────────────────────────
  loadReservation(id: string): void {
    this._isLoading.set(true);
    this._error.set(null);

    this.reservationService.getById(id).subscribe({
      next: (reservation) => {
        this._reservation.set(reservation);
        this._isLoading.set(false);
      },
      error: (err: Error) => {
        this._error.set(err.message);
        this._isLoading.set(false);
      },
    });

    this.reservationService.getStock().subscribe({
      next: (stock) => this.stockItems.set(stock),
    });
  }

  // ── Actions ───────────────────────────────────────────────────────────────
  openConfirmModal(): void  { this._showConfirm.set(true); }
  closeConfirmModal(): void { this._showConfirm.set(false); }
  openRefuseModal(): void   { this._showRefuse.set(true); }
  closeRefuseModal(): void  { this._showRefuse.set(false); }

  accept(): void {
    const res = this._reservation();
    if (!res) return;

    const payload: UpdateStatusPayload = { status: ReservationStatus.Confirmee };
    this._isLoading.set(true);

    this.reservationService.updateStatus(res.id, payload).subscribe({
      next: (updated) => {
        this._reservation.set(updated);
        this._actionDone.set(true);
        this._showConfirm.set(false);
        this._isLoading.set(false);
      },
      error: (err: Error) => {
        this._error.set(err.message);
        this._isLoading.set(false);
      },
    });
  }

  refuse(value: RefusalFormValue): void {
    const res = this._reservation();
    if (!res) return;

    const payload: UpdateStatusPayload = {
      status:        ReservationStatus.Refusee,
      refusalReason: value.selectedReason || value.customMessage,
    };
    this._isLoading.set(true);

    this.reservationService.updateStatus(res.id, payload).subscribe({
      next: (updated) => {
        this._reservation.set(updated);
        this._actionDone.set(true);
        this._showRefuse.set(false);
        this._isLoading.set(false);
      },
      error: (err: Error) => {
        this._error.set(err.message);
        this._isLoading.set(false);
      },
    });
  }

  markPickedUp(): void {
    const res = this._reservation();
    if (!res) return;

    const payload: UpdateStatusPayload = { status: ReservationStatus.Recuperee };
    this._isLoading.set(true);

    this.reservationService.updateStatus(res.id, payload).subscribe({
      next: (updated) => {
        this._reservation.set(updated);
        this._actionDone.set(true);
        this._isLoading.set(false);
      },
      error: (err: Error) => {
        this._error.set(err.message);
        this._isLoading.set(false);
      },
    });
  }

  navigateBack(): void {
    this.router.navigate(['/pharmacy/reservations']);
  }

  navigateToStock(): void {
    this.router.navigate(['/pharmacy/stock']);
  }

  // ── Utilitaires ───────────────────────────────────────────────────────────
  private formatDate(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day:    '2-digit',
      month:  'short',
      year:   'numeric',
      hour:   '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  }
}