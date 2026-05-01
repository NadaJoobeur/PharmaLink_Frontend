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
  private readonly stockService = inject(PharmacyStockService);
  private readonly router = inject(Router);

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

  // Expose le statut courant de la reservation.
  readonly statut = computed(() => this._reservation()?.statut ?? null);

  // Construit la timeline visible a partir de la reservation chargee.
  readonly timeline = computed((): TimelineEvent[] => {
    const res = this._reservation();
    if (!res) return [];

    const evenements: TimelineEvent[] = [
      { label: 'Reservation creee', time: this.formaterDate(res.createdAt), status: 'done', type: 'cree' },
    ];

    if (res.confirmedAt) {
      evenements.push({
        label: 'Reservation confirmee',
        time: this.formaterDate(res.confirmedAt),
        status: 'done',
        type: 'confirme',
      });
    }

    if (res.statut === StatutReservation.Confirmee) {
      evenements.push({
        label: 'En attente de recuperation',
        time: 'En cours',
        status: 'current',
        type: 'confirme_actif',
      });
    }

    if (res.statut === StatutReservation.Recuperee) {
      evenements.push({
        label: 'Recuperee par le patient',
        time: this.formaterDate(res.updatedAt),
        status: 'done',
        type: 'recupere',
      });
    }

    if (res.statut === StatutReservation.Refusee) {
      evenements.push({
        label: res.motifRefus ? `Refusee : ${res.motifRefus}` : 'Reservation refusee par la pharmacie',
        time: this.formaterDate(res.updatedAt),
        status: 'done',
        type: 'refuse',
      });
    }

    if (res.statut === StatutReservation.Annulee) {
      evenements.push({
        label: 'Reservation annulee',
        time: this.formaterDate(res.updatedAt),
        status: 'done',
        type: 'annule',
      });
    }

    if (res.statut === StatutReservation.Expiree) {
      evenements.push({
        label: 'Reservation expiree',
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

  // Retourne l expiration seulement quand elle reste utile a afficher.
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

  // Charge la reservation detaillee et le stock visible par la pharmacie.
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

  // Ouvre la modale de confirmation.
  ouvrirModalConfirmation(): void {
    this._erreurAction.set(null);
    this._voirConfirm.set(true);
  }

  // Ferme la modale de confirmation.
  fermerModalConfirmation(): void {
    this._voirConfirm.set(false);
  }

  // Ouvre la modale de refus.
  ouvrirModalRefus(): void {
    this._erreurAction.set(null);
    this._voirRefus.set(true);
  }

  // Ferme la modale de refus.
  fermerModalRefus(): void {
    this._voirRefus.set(false);
  }

  // Confirme la reservation puis resynchronise l ecran.
  confirmer(): void {
    this.executerMiseAJourStatut(
      { status: StatutReservation.Confirmee },
      { fermerConfirmation: true }
    );
  }

  // Refuse la reservation puis resynchronise l ecran.
  refuser(valeur: RefusalFormValue): void {
    this.executerMiseAJourStatut(
      {
        status: StatutReservation.Refusee,
        refusalReason: valeur.selectedReason || valeur.customMessage,
      },
      { fermerRefus: true }
    );
  }

  // Marque la reservation comme recuperee puis resynchronise l ecran.
  marquerRecuperee(): void {
    this.executerMiseAJourStatut(
      { status: StatutReservation.Recuperee },
      {}
    );
  }

  // Revient a la liste des reservations.
  retourListe(): void {
    this.router.navigate(['/pharmacy/reservations']);
  }

  // Navigue vers le stock avec un filtre eventuel.
  allerAuStock(nomMedicament?: string | null): void {
    if (nomMedicament) {
      this.router.navigate(['/pharmacy/stock'], { queryParams: { search: nomMedicament } });
      return;
    }

    this.router.navigate(['/pharmacy/stock']);
  }

  // Efface le message de succes apres affichage.
  reinitialiserActionFaite(): void {
    this._actionFaite.set(false);
  }

  // Execute une mutation de statut puis recharge les donnees.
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

  // Recharge reservation et stock apres une action reussie.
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

  // Formate une date ISO pour l affichage detail.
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
