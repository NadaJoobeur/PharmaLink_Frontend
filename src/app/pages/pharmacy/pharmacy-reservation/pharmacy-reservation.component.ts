import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { ReservationPageHeaderComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-page-header/reservation-page-header.component';
import { ReservationSearchBarComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-search-bar/reservation-search-bar.component';
import { ReservationStatusTabsComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-status-tabs/reservation-status-tabs.component';
import { ReservationListComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-list/reservation-list.component';
import { PageTitleService } from '../../../../services/page-title.service';

import {
  FiltreStatutReservation,
  Reservation,
  StatutReservation,
} from '../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { PharmacyReservationService } from '../../../../core/pharmacy/reservations/services/pharmacy-reservation.service';

@Component({
  selector: 'app-pharmacy-reservations',
  standalone: true,
  imports: [
    ReservationPageHeaderComponent,
    ReservationSearchBarComponent,
    ReservationStatusTabsComponent,
    ReservationListComponent,
  ],
  templateUrl: './pharmacy-reservation.component.html',
  styleUrl: './pharmacy-reservation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyReservationsComponent implements OnInit {

  private readonly reservationService = inject(PharmacyReservationService);
  private readonly titleService       = inject(PageTitleService);

  readonly recherche     = signal('');
  readonly filtreActif   = signal<FiltreStatutReservation>('all');
  readonly reservations  = signal<readonly Reservation[]>([]);

  ngOnInit(): void {
    this.titleService.set('Réservations');
    this.reservationService.getAll().subscribe(donnees => {
      this.reservations.set(donnees);
    });
  }

  // Filtre les réservations selon la recherche texte et l'onglet actif.
  readonly reservationsFiltrees = computed(() => {
    const recherche    = this.recherche().trim().toLowerCase();
    const filtreActif  = this.filtreActif();

    return this.reservations().filter(reservation => {
      const correspondRecherche =
        !recherche ||
        reservation.nomPatient.toLowerCase().includes(recherche) ||
        reservation.medicaments.some(m => m.nom.toLowerCase().includes(recherche));

      // La comparaison fonctionne car FiltreStatutReservation et StatutReservation partagent les mêmes valeurs.
      const correspondFiltre = filtreActif === 'all' || reservation.statut === filtreActif;

      return correspondRecherche && correspondFiltre;
    });
  });

  // Compteurs par statut pour les onglets de filtrage.
  readonly compteursStatuts = computed((): Record<FiltreStatutReservation, number> => ({
    all:       this.reservations().length,
    pending:   this.reservations().filter(r => r.statut === StatutReservation.EnAttente).length,
    confirmed: this.reservations().filter(r => r.statut === StatutReservation.Confirmee).length,
    refused:   this.reservations().filter(r => r.statut === StatutReservation.Refusee).length,
    retrieved: this.reservations().filter(r => r.statut === StatutReservation.Recuperee).length,
    expired:   this.reservations().filter(r => r.statut === StatutReservation.Expiree).length,
    cancelled: this.reservations().filter(r => r.statut === StatutReservation.Annulee).length,
  }));
}