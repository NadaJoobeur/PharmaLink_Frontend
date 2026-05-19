import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { StatutReservation } from '../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { AdminReservation } from '../../../../core/admin/models/admin-reservation.model';
import { ReservationManagementService } from '../../../../core/admin/services/reservation-management.service';
import { TimelineEvent } from '../../../../core/shared/models/timeline-event.model';
import { RefusalFormValue } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/refuse-reservation-modal/refuse-reservation-modal.component';
import { StockAlertItem } from '../../../../core/pharmacy/stock/models/stock.model';
import { PharmacyStockService } from '../../../../core/pharmacy/stock/services/pharmacy-stock.service';

@Injectable()
export class AdminReservationDetailFacade {

  private readonly destroyRef        = inject(DestroyRef);
  private readonly router            = inject(Router);
  private readonly reservationService = inject(ReservationManagementService);
  private readonly stockService      = inject(PharmacyStockService);

  private readonly _reservation  = signal<AdminReservation | null>(null);
  private readonly _loading      = signal<boolean>(false);
  private readonly _error        = signal<string | null>(null);
  private readonly _actionDone   = signal<boolean>(false);
  private readonly _showConfirm  = signal<boolean>(false);
  private readonly _showRefuse   = signal<boolean>(false);
  private readonly _stockItems   = signal<StockAlertItem[]>([]);

  readonly reservation = this._reservation.asReadonly();
  readonly isLoading   = this._loading.asReadonly();
  readonly error       = this._error.asReadonly();
  readonly actionDone  = this._actionDone.asReadonly();
  readonly showConfirm = this._showConfirm.asReadonly();
  readonly showRefuse  = this._showRefuse.asReadonly();
  readonly stockItems  = this._stockItems.asReadonly();

  // Statut courant extrait de la rÃ©servation chargÃ©e.
  readonly status = computed(() => this._reservation()?.statut ?? null);

  // Construit la timeline avec types de couleur selon le statut.
  readonly timeline = computed((): TimelineEvent[] => {
    const r = this._reservation();
    if (!r) return [];

    const events: TimelineEvent[] = [
      { label: 'R\u00e9servation cr\u00e9\u00e9e', time: this.formatDate(r.createdAt), status: 'done', type: 'cree' },
    ];

    if (r.confirmedAt) {
      events.push({ label: 'R\u00e9servation confirm\u00e9e', time: this.formatDate(r.confirmedAt), status: 'done', type: 'confirme' });
    }
    if (r.statut === StatutReservation.Confirmee) {
      events.push({ label: 'En attente de r\u00e9cup\u00e9ration', time: 'En cours', status: 'current', type: 'confirme_actif' });
    }
    if (r.statut === StatutReservation.Recuperee) {
      events.push({ label: 'R\u00e9cup\u00e9r\u00e9e par le patient', time: this.formatDate(r.updatedAt), status: 'done', type: 'recupere' });
    }
    if (r.statut === StatutReservation.Refusee) {
      events.push({ label: r.motifRefus ? `Refus\u00e9e : ${r.motifRefus}` : 'R\u00e9servation refus\u00e9e', time: this.formatDate(r.updatedAt), status: 'done', type: 'refuse' });
    }
    if (r.statut === StatutReservation.Annulee) {
      events.push({ label: 'R\u00e9servation annul\u00e9e', time: this.formatDate(r.updatedAt), status: 'done', type: 'annule' });
    }
    if (r.statut === StatutReservation.Expiree) {
      events.push({ label: 'R\u00e9servation expir\u00e9e', time: this.formatDate(r.updatedAt), status: 'done', type: 'expire' });
    }
    if (r.statut === StatutReservation.EnAttente) {
      events.push({ label: 'En attente de traitement', time: 'En cours', status: 'current', type: 'en_attente' });
    }
    return events;
  });

  // Date d'expiration affichÃ©e uniquement si la rÃ©servation est confirmÃ©e ou rÃ©cupÃ©rÃ©e.
  readonly expiresAt = computed((): string | null => {
    const r = this._reservation();
    if (!r) return null;
    if (r.statut !== StatutReservation.Confirmee && r.statut !== StatutReservation.Recuperee) return null;
    return r.expiresAt;
  });

  // Charge la rÃ©servation et le stock en parallÃ¨le.
  loadReservation(id: string): void {
    this._loading.set(true);
    this._error.set(null);

    forkJoin({
      reservation: this.reservationService.getReservationById(id),
      stock:       this.stockService.getAll().pipe(catchError(() => of([]))),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ reservation, stock }) => {
        this._loading.set(false);
        if (!reservation) {
          this._error.set('Cette r\u00e9servation est introuvable.');
          return;
        }
        this._reservation.set(reservation);
        this._stockItems.set(stock);
      });
  }

  openConfirmModal():  void { this._showConfirm.set(true);  }
  closeConfirmModal(): void { this._showConfirm.set(false); }
  openRefuseModal():   void { this._showRefuse.set(true);   }
  closeRefuseModal():  void { this._showRefuse.set(false);  }

  handleStatusSelection(statut: StatutReservation): void {
    const reservation = this._reservation();
    if (!reservation || reservation.statut === statut) {
      return;
    }

    if (statut === StatutReservation.Confirmee) {
      this.openConfirmModal();
      return;
    }

    if (statut === StatutReservation.Refusee) {
      this.openRefuseModal();
      return;
    }

    this.updateStatus(statut);
  }

  // Confirme la rÃ©servation â€” PATCH status: 'confirmed'.
  accept(): void {
    this.updateStatus(StatutReservation.Confirmee);
    this._showConfirm.set(false);
  }

  // Refuse la rÃ©servation avec motif â€” PATCH status: 'refused'.
  refuse(value: RefusalFormValue): void {
    const motif = value.selectedReason || value.customMessage;
    this.updateStatus(StatutReservation.Refusee, motif);
    this._showRefuse.set(false);
  }

  // Marque la rÃ©servation comme rÃ©cupÃ©rÃ©e â€” PATCH status: 'retrieved'.
  markPickedUp(): void { this.updateStatus(StatutReservation.Recuperee); }

  navigateBack(): void { this.router.navigate(['/admin/reservations']); }

  // Appelle le service pour mettre Ã  jour le statut et rafraÃ®chit la rÃ©servation locale.
  private updateStatus(statut: StatutReservation, motifRefus?: string): void {
    const r = this._reservation();
    if (!r) return;

    this._loading.set(true);
    this._error.set(null);

    this.reservationService
      .updateReservationStatus(r.id, statut, motifRefus)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(updated => {
        this._loading.set(false);
        if (!updated) {
          this._error.set('Impossible de mettre \u00e0 jour le statut.');
          return;
        }
        this._reservation.set(updated);
        this._actionDone.set(true);
      });
  }

  private formatDate(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(iso));
  }
}
