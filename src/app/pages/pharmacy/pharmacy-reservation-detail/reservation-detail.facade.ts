import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import {
  MettreAJourStatutPayload,
  Reservation,
  StatutReservation,
} from '../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { PharmacyReservationService } from '../../../../core/pharmacy/reservations/services/pharmacy-reservation.service';
import { PharmacyStockService } from '../../../../core/pharmacy/stock/services/pharmacy-stock.service';
import { StockAlertItem } from '../../../../core/pharmacy/stock/models/stock.model';
import { PharmacyNotificationService } from '../../../../core/pharmacy/notifications/services/pharmacy-notification.service';
import { TimelineEvent } from '../../../../core/shared/models/timeline-event.model';
import { RefusalFormValue } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/refuse-reservation-modal/refuse-reservation-modal.component';

@Injectable()
export class ReservationDetailFacade {

  private readonly reservationService = inject(PharmacyReservationService);
  private readonly stockService = inject(PharmacyStockService);
  private readonly notificationService = inject(PharmacyNotificationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _reservation = signal<Reservation | null>(null);
  private readonly _stockItems = signal<StockAlertItem[]>([]);
  private readonly _chargement = signal<boolean>(false);
  private readonly _erreurChargement = signal<string | null>(null);
  private readonly _erreurAction = signal<string | null>(null);
  private readonly _actionFaite = signal<boolean>(false);
  private readonly _voirConfirm = signal<boolean>(false);
  private readonly _voirRefus = signal<boolean>(false);

  readonly reservation = this._reservation.asReadonly();
  readonly stockItems = this._stockItems.asReadonly();
  readonly chargement = this._chargement.asReadonly();
  readonly erreurChargement = this._erreurChargement.asReadonly();
  readonly erreurAction = this._erreurAction.asReadonly();
  readonly actionFaite = this._actionFaite.asReadonly();
  readonly voirConfirm = this._voirConfirm.asReadonly();
  readonly voirRefus = this._voirRefus.asReadonly();

  readonly statut = computed(() => this._reservation()?.statut ?? null);

  readonly timeline = computed((): TimelineEvent[] => {
    const res = this._reservation();
    if (!res) return [];

    const evenements: TimelineEvent[] = [
      { label: 'Réservation créée', time: this.formaterDate(res.createdAt), status: 'done', type: 'cree' },
    ];

    if (res.confirmedAt) {
      evenements.push({
        label: 'Réservation confirmée',
        time: this.formaterDate(res.confirmedAt),
        status: 'done',
        type: 'confirme',
      });
    }

    if (res.statut === StatutReservation.Confirmee) {
      evenements.push({
        label: 'En attente de récupération',
        time: 'En cours',
        status: 'current',
        type: 'confirme_actif',
      });
    }

    if (res.statut === StatutReservation.Recuperee) {
      evenements.push({
        label: 'R\u00e9cup\u00e9r\u00e9e par le patient',
        time: this.formaterDate(res.updatedAt),
        status: 'done',
        type: 'recupere',
      });
    }

    if (res.statut === StatutReservation.Refusee) {
      evenements.push({
        label: res.motifRefus ? `Refus\u00e9e : ${res.motifRefus}` : 'R\u00e9servation refus\u00e9e par la pharmacie',
        time: this.formaterDate(res.updatedAt),
        status: 'done',
        type: 'refuse',
      });
    }

    if (res.statut === StatutReservation.Annulee) {
      evenements.push({
        label: 'R\u00e9servation annul\u00e9e',
        time: this.formaterDate(res.updatedAt),
        status: 'done',
        type: 'annule',
      });
    }

    if (res.statut === StatutReservation.Expiree) {
      evenements.push({
        label: 'R\u00e9servation expir\u00e9e',
        time: this.formaterDate(res.updatedAt),
        status: 'done',
        type: 'expire',
      });
    }

    if (res.statut === StatutReservation.EnAttente) {
      evenements.push({
        label: 'En attente de traitement',
        time: 'En cours',
        status: 'current',
        type: 'en_attente',
      });
    }

    return evenements;
  });

  readonly expiresAt = computed((): string | null => {
    const res = this._reservation();
    if (!res) return null;

    if (
      res.statut !== StatutReservation.Confirmee &&
      res.statut !== StatutReservation.Recuperee
    ) {
      return null;
    }

    return res.expiresAt;
  });

  constructor() {
    this.notificationService.getReservationEvents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ data }) => {
        const currentReservation = this._reservation();
        const referenceId = data?.reservationId != null ? String(data.reservationId) : null;

        if (!currentReservation || !referenceId || currentReservation.id !== referenceId) {
          return;
        }

        this.rechargerSilencieusement(currentReservation.id);
      });

    this.notificationService.getStreamOpenedEvents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const currentReservation = this._reservation();

        if (!currentReservation) {
          return;
        }

        this.rechargerSilencieusement(currentReservation.id);
      });
  }

  chargerReservation(id: string): void {
    this._chargement.set(true);
    this._erreurChargement.set(null);
    this._erreurAction.set(null);

    forkJoin({
      reservation: this.reservationService.getById(id),
      stock: this.stockService.getAll().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ reservation, stock }) => {
        this._reservation.set(reservation);
        this._stockItems.set(stock);
        this._chargement.set(false);
      },
      error: (err: Error) => {
        this._erreurChargement.set(err.message);
        this._chargement.set(false);
      },
    });
  }

  ouvrirModalConfirmation(): void {
    this._erreurAction.set(null);
    this._voirConfirm.set(true);
  }

  fermerModalConfirmation(): void {
    this._voirConfirm.set(false);
  }

  ouvrirModalRefus(): void {
    this._erreurAction.set(null);
    this._voirRefus.set(true);
  }

  fermerModalRefus(): void {
    this._voirRefus.set(false);
  }

  confirmer(): void {
    this.executerMiseAJourStatut(
      { status: StatutReservation.Confirmee },
      { fermerConfirmation: true }
    );
  }

  refuser(valeur: RefusalFormValue): void {
    this.executerMiseAJourStatut(
      {
        status: StatutReservation.Refusee,
        refusalReason: valeur.selectedReason || valeur.customMessage,
      },
      { fermerRefus: true }
    );
  }

  marquerRecuperee(): void {
    this.executerMiseAJourStatut(
      { status: StatutReservation.Recuperee },
      {}
    );
  }

  retourListe(): void {
    this.router.navigate(['/pharmacy/reservations']);
  }

  allerAuStock(nomMedicament?: string | null): void {
    if (nomMedicament) {
      this.router.navigate(['/pharmacy/stock'], { queryParams: { search: nomMedicament } });
      return;
    }

    this.router.navigate(['/pharmacy/stock']);
  }

  reinitialiserActionFaite(): void {
    this._actionFaite.set(false);
  }

  private executerMiseAJourStatut(
    payload: MettreAJourStatutPayload,
    options: { fermerConfirmation?: boolean; fermerRefus?: boolean }
  ): void {
    const res = this._reservation();
    if (!res) return;

    this._chargement.set(true);
    this._erreurAction.set(null);

    this.reservationService.mettreAJourStatut(res.id, payload).subscribe({
      next: () => {
        if (options.fermerConfirmation) {
          this._voirConfirm.set(false);
        }

        if (options.fermerRefus) {
          this._voirRefus.set(false);
        }

        this.rechargerApresAction(res.id);
      },
      error: (err: Error) => {
        this._erreurAction.set(err.message);
        this._chargement.set(false);
      },
    });
  }

  private rechargerApresAction(id: string): void {
    forkJoin({
      reservation: this.reservationService.getById(id),
      stock: this.stockService.getAll().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ reservation, stock }) => {
        this._reservation.set(reservation);
        this._stockItems.set(stock);
        this._actionFaite.set(true);
        this._chargement.set(false);
      },
      error: (err: Error) => {
        this._erreurAction.set(err.message || 'Action effectuee, mais impossible de rafraichir les donnees.');
        this._chargement.set(false);
      },
    });
  }

  private rechargerSilencieusement(id: string): void {
    forkJoin({
      reservation: this.reservationService.getById(id),
      stock: this.stockService.getAll().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ reservation, stock }) => {
        this._reservation.set(reservation);
        this._stockItems.set(stock);
        this._erreurChargement.set(null);
        this._erreurAction.set(null);
      },
      error: () => {
        // On n affiche pas d erreur bloquante pour un simple refresh passif.
      },
    });
  }

  private formaterDate(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  }
}

