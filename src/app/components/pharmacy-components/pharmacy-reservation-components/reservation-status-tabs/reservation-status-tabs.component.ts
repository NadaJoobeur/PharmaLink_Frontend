import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FiltreStatutReservation,
  OngletStatutReservation,
} from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';

@Component({
  selector: 'app-reservation-status-tabs',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './reservation-status-tabs.component.html',
  styleUrl: './reservation-status-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationStatusTabsComponent {

  readonly filtreActif = input<FiltreStatutReservation>('all');

  // Compteurs par statut — clés = valeurs API backend.
  readonly compteurs = input<Record<FiltreStatutReservation, number>>({
    all:       0,
    pending:   0,
    confirmed: 0,
    refused:   0,
    retrieved: 0,
    expired:   0,
    cancelled: 0,
  });

  readonly changementFiltre = output<FiltreStatutReservation>();

  // Définition des onglets — libellés en français, valeurs = valeurs API.
  readonly onglets = computed<readonly OngletStatutReservation[]>(() => [
    { valeur: 'all',       libelle: 'Toutes',      compteur: this.compteurs().all       },
    { valeur: 'pending',   libelle: 'En attente',   compteur: this.compteurs().pending   },
    { valeur: 'confirmed', libelle: 'Confirmées',   compteur: this.compteurs().confirmed },
    { valeur: 'refused',   libelle: 'Refusées',     compteur: this.compteurs().refused   },
    { valeur: 'retrieved', libelle: 'Récupérées',   compteur: this.compteurs().retrieved },
    { valeur: 'expired',   libelle: 'Expirées',     compteur: this.compteurs().expired   },
    { valeur: 'cancelled', libelle: 'Annulées',     compteur: this.compteurs().cancelled },
  ]);

  selectionner(filtre: FiltreStatutReservation): void {
    this.changementFiltre.emit(filtre);
  }
}