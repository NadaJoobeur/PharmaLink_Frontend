import { Injectable, computed, inject, signal } from '@angular/core';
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
import { TimelineEvent } from '../../../../models/timeline-event.model';
import { RefusalFormValue } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/refuse-reservation-modal/refuse-reservation-modal.component';

@Injectable()
export class ReservationDetailFacade {

  private readonly reservationService = inject(PharmacyReservationService);
  private readonly stockService       = inject(PharmacyStockService);
  private readonly router             = inject(Router);

  // ── Signals privés ─────────────────────────────────────────────────────────
  private readonly _reservation = signal<Reservation | null>(null);
  private readonly _stockItems  = signal<StockAlertItem[]>([]);
  private readonly _chargement  = signal<boolean>(false);
  private readonly _erreur      = signal<string | null>(null);
  private readonly _actionFaite = signal<boolean>(false);
  private readonly _voirConfirm = signal<boolean>(false);
  private readonly _voirRefus   = signal<boolean>(false);

  // ── Signals publics (lecture seule) ────────────────────────────────────────
  readonly reservation = this._reservation.asReadonly();
  readonly stockItems  = this._stockItems.asReadonly();
  readonly chargement  = this._chargement.asReadonly();
  readonly erreur      = this._erreur.asReadonly();
  readonly actionFaite = this._actionFaite.asReadonly();
  readonly voirConfirm = this._voirConfirm.asReadonly();
  readonly voirRefus   = this._voirRefus.asReadonly();

  // ── Computed ───────────────────────────────────────────────────────────────
  readonly statut = computed(() => this._reservation()?.statut ?? null);

  // Construit la timeline d'événements à partir des données de la réservation.
  readonly timeline = computed((): TimelineEvent[] => {
    const res = this._reservation();
    if (!res) return [];

    const evenements: TimelineEvent[] = [
      { label: 'Réservation créée', time: this.formaterDate(res.createdAt), status: 'done', type: 'cree' },
    ];

    if (res.confirmedAt) {
      evenements.push({
        label:  'Réservation confirmée',
        time:   this.formaterDate(res.confirmedAt),
        status: 'done',
        type:   'confirme',
      });
    }

    // Confirmee mais pas encore recuperee : patient attendu, pulse bleu.
    if (res.statut === StatutReservation.Confirmee) {
      evenements.push({
        label:  'En attente de récupération',
        time:   'En cours',
        status: 'current',
        type:   'confirme_actif',
      });
    }

    if (res.statut === StatutReservation.Recuperee) {
      evenements.push({
        label:  'Récupérée par le patient',
        time:   this.formaterDate(res.updatedAt),
        status: 'done',
        type:   'recupere',
      });
    }

    if (res.statut === StatutReservation.Refusee) {
      evenements.push({
        label:  res.motifRefus ? `Refusée : ${res.motifRefus}` : 'Réservation refusée par la pharmacie',
        time:   this.formaterDate(res.updatedAt),
        status: 'done',
        type:   'refuse',
      });
    }

    if (res.statut === StatutReservation.Annulee) {
      evenements.push({
        label:  'Réservation annulée',
        time:   this.formaterDate(res.updatedAt),
        status: 'done',
        type:   'annule',
      });
    }

    if (res.statut === StatutReservation.Expiree) {
      evenements.push({
        label:  'Réservation expirée',
        time:   this.formaterDate(res.updatedAt),
        status: 'done',
        type:   'expire',
      });
    }

    if (res.statut === StatutReservation.EnAttente) {
      evenements.push({
        label:  'En attente de traitement',
        time:   'En cours',
        status: 'current',
        type:   'en_attente',
      });
    }

    return evenements;
  });

  // Retourne la date d'expiration uniquement pour les statuts où elle est pertinente.
  readonly expiresAt = computed((): string | null => {
    const res = this._reservation();
    if (!res) return null;
    if (
      res.statut !== StatutReservation.Confirmee &&
      res.statut !== StatutReservation.Recuperee
    ) return null;
    return res.expiresAt;
  });

  // ── Chargement ─────────────────────────────────────────────────────────────

  // Charge la réservation et le stock de la pharmacie en parallèle.
  chargerReservation(id: string): void {
    this._chargement.set(true);
    this._erreur.set(null);

    forkJoin({
      reservation: this.reservationService.getById(id),
      // Si le stock est indisponible, on continue sans bloquer l'affichage.
      stock: this.stockService.getAll().pipe(catchError(() => of([]))),
    }).subscribe({
      next:  ({ reservation, stock }) => {
        this._reservation.set(reservation);
        this._stockItems.set(stock);
        this._chargement.set(false);
      },
      error: (err: Error) => {
        this._erreur.set(err.message);
        this._chargement.set(false);
      },
    });
  }

  // ── Actions ────────────────────────────────────────────────────────────────
  ouvrirModalConfirmation(): void  { this._voirConfirm.set(true);  }
  fermerModalConfirmation(): void  { this._voirConfirm.set(false); }
  ouvrirModalRefus(): void         { this._voirRefus.set(true);    }
  fermerModalRefus(): void         { this._voirRefus.set(false);   }

  // Confirme la réservation — PATCH status: "confirmed".
  confirmer(): void {
    const res = this._reservation();
    if (!res) return;

    const payload: MettreAJourStatutPayload = { status: StatutReservation.Confirmee };
    this._chargement.set(true);

    this.reservationService.mettreAJourStatut(res.id, payload).subscribe({
      next:  (miseAJour) => {
        this._reservation.set(miseAJour);
        this._actionFaite.set(true);
        this._voirConfirm.set(false);
        this._chargement.set(false);
      },
      error: (err: Error) => {
        this._erreur.set(err.message);
        this._chargement.set(false);
      },
    });
  }

  // Refuse la réservation — PATCH status: "refused" + motif obligatoire.
  refuser(valeur: RefusalFormValue): void {
    const res = this._reservation();
    if (!res) return;

    const payload: MettreAJourStatutPayload = {
      status:        StatutReservation.Refusee,
      refusalReason: valeur.selectedReason || valeur.customMessage,
    };
    this._chargement.set(true);

    this.reservationService.mettreAJourStatut(res.id, payload).subscribe({
      next:  (miseAJour) => {
        this._reservation.set(miseAJour);
        this._actionFaite.set(true);
        this._voirRefus.set(false);
        this._chargement.set(false);
      },
      error: (err: Error) => {
        this._erreur.set(err.message);
        this._chargement.set(false);
      },
    });
  }

  // Marque la réservation comme récupérée — PATCH status: "retrieved".
  marquerRecuperee(): void {
    const res = this._reservation();
    if (!res) return;

    const payload: MettreAJourStatutPayload = { status: StatutReservation.Recuperee };
    this._chargement.set(true);

    this.reservationService.mettreAJourStatut(res.id, payload).subscribe({
      next:  (miseAJour) => {
        this._reservation.set(miseAJour);
        this._actionFaite.set(true);
        this._chargement.set(false);
      },
      error: (err: Error) => {
        this._erreur.set(err.message);
        this._chargement.set(false);
      },
    });
  }

  retourListe(): void {
    this.router.navigate(['/pharmacy/reservations']);
  }

  // Navigue vers le stock, avec filtre de recherche si un nom de médicament est fourni.
  allerAuStock(nomMedicament?: string | null): void {
    if (nomMedicament) {
      this.router.navigate(['/pharmacy/stock'], { queryParams: { search: nomMedicament } });
    } else {
      this.router.navigate(['/pharmacy/stock']);
    }
  }

  // ── Utilitaire ─────────────────────────────────────────────────────────────
  private formaterDate(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day:    '2-digit',
      month:  'short',
      year:   'numeric',
      hour:   '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  }
}



