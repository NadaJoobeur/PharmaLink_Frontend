import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';
import { PharmacyReservationService } from '../../../../core/pharmacy/reservations/services/pharmacy-reservation.service';
import {
  FiltreStatutReservation,
  Reservation,
  StatutReservation,
} from '../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';

import { ReservationPageHeaderComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-page-header/reservation-page-header.component';
import { ReservationSearchBarComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-search-bar/reservation-search-bar.component';
import { ReservationStatusTabsComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-status-tabs/reservation-status-tabs.component';
import { ReservationListComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-list/reservation-list.component';
import { ReservationDeleteConfirmModalComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-delete-confirm-modal/reservation-delete-confirm-modal.component';

@Component({
  selector: 'app-pharmacy-reservations',
  standalone: true,
  imports: [
    ReservationPageHeaderComponent,
    ReservationSearchBarComponent,
    ReservationStatusTabsComponent,
    ReservationListComponent,
    ReservationDeleteConfirmModalComponent,
  ],
  templateUrl: './pharmacy-reservation.component.html',
  styleUrl: './pharmacy-reservation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyReservationsComponent implements OnInit, OnDestroy {
  private static readonly SUCCESS_BANNER_DURATION_MS = 3500;

  private readonly reservationService = inject(PharmacyReservationService);
  private readonly titleService = inject(PageTitleService);
  private successBannerTimeoutId: ReturnType<typeof setTimeout> | null = null;

  readonly recherche = signal('');
  readonly filtreActif = signal<FiltreStatutReservation>('all');
  readonly reservations = signal<readonly Reservation[]>([]);
  readonly chargement = signal(false);
  readonly erreurChargement = signal<string | null>(null);

  readonly reservationASupprimer = signal<Reservation | null>(null);
  readonly voirModalSuppression = signal(false);
  readonly erreurSuppression = signal<string | null>(null);
  readonly suppressionEnCours = signal(false);
  readonly succesSuppression = signal<string | null>(null);

  ngOnInit(): void {
    this.titleService.set('Réservations');
    this.chargerReservations();
  }

  ngOnDestroy(): void {
    this.effacerMinuterieSucces();
  }

  readonly reservationsFiltrees = computed(() => {
    const recherche = this.recherche().trim().toLowerCase();
    const filtreActif = this.filtreActif();

    return this.reservations().filter((reservation) => {
      const correspondRecherche =
        !recherche ||
        reservation.nomPatient.toLowerCase().includes(recherche) ||
        reservation.medicaments.some((medicament) => medicament.nom.toLowerCase().includes(recherche));

      const correspondFiltre = filtreActif === 'all' || reservation.statut === filtreActif;
      return correspondRecherche && correspondFiltre;
    });
  });

  readonly compteursStatuts = computed((): Record<FiltreStatutReservation, number> => ({
    all: this.reservations().length,
    pending: this.reservations().filter((reservation) => reservation.statut === StatutReservation.EnAttente).length,
    confirmed: this.reservations().filter((reservation) => reservation.statut === StatutReservation.Confirmee).length,
    refused: this.reservations().filter((reservation) => reservation.statut === StatutReservation.Refusee).length,
    retrieved: this.reservations().filter((reservation) => reservation.statut === StatutReservation.Recuperee).length,
    expired: this.reservations().filter((reservation) => reservation.statut === StatutReservation.Expiree).length,
    cancelled: this.reservations().filter((reservation) => reservation.statut === StatutReservation.Annulee).length,
  }));

  // Ouvre la modale de suppression pour la réservation cible.
  ouvrirModalSuppression(reservation: Reservation): void {
    this.erreurSuppression.set(null);
    this.reservationASupprimer.set(reservation);
    this.voirModalSuppression.set(true);
  }

  // Ferme la modale si aucune suppression n est en cours.
  fermerModalSuppression(): void {
    if (this.suppressionEnCours()) {
      return;
    }

    this.voirModalSuppression.set(false);
    this.reservationASupprimer.set(null);
  }

  // Supprime la réservation puis recharge la liste depuis le backend.
  confirmerSuppression(): void {
    const reservation = this.reservationASupprimer();

    if (!reservation || this.suppressionEnCours()) {
      return;
    }

    this.suppressionEnCours.set(true);
    this.erreurSuppression.set(null);

    this.reservationService.delete(reservation.id).subscribe({
      next: () => {
        this.suppressionEnCours.set(false);
        this.voirModalSuppression.set(false);
        this.reservationASupprimer.set(null);
        this.afficherSuccesSuppression(
          `La réservation de ${reservation.nomPatient} a été supprimée avec succès.`
        );
        this.chargerReservations();
      },
      error: (error: Error) => {
        this.erreurSuppression.set(error.message?.trim() || 'Impossible de supprimer la réservation.');
        this.suppressionEnCours.set(false);
      }
    });
  }

  fermerBanniereSucces(): void {
    this.effacerMinuterieSucces();
    this.succesSuppression.set(null);
  }

  // Recharge la liste visible des reservations pharmacie.
  private chargerReservations(): void {
    this.chargement.set(true);
    this.erreurChargement.set(null);

    this.reservationService.getAll().subscribe({
      next: (donnees) => {
        this.reservations.set(donnees);
        this.chargement.set(false);
      },
      error: (error: Error) => {
        this.erreurChargement.set(error.message?.trim() || 'Impossible de charger les réservations.');
        this.chargement.set(false);
      },
    });
  }

  private afficherSuccesSuppression(message: string): void {
    this.effacerMinuterieSucces();
    this.succesSuppression.set(message);
    this.successBannerTimeoutId = setTimeout(() => {
      this.succesSuppression.set(null);
      this.successBannerTimeoutId = null;
    }, PharmacyReservationsComponent.SUCCESS_BANNER_DURATION_MS);
  }

  private effacerMinuterieSucces(): void {
    if (this.successBannerTimeoutId) {
      clearTimeout(this.successBannerTimeoutId);
      this.successBannerTimeoutId = null;
    }
  }
}
