import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FiltreStatutDemandeStaff,
  OngletStatutDemandeStaff,
} from '../../../../../core/pharmacy/approvisionnements/models/pharmacy-approvisionnement.model';

@Component({
  selector: 'app-approvisionnement-status-tabs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './approvisionnement-status-tabs.component.html',
  styleUrl: './approvisionnement-status-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovisionnementStatusTabsComponent {
  readonly filtreActif = input<FiltreStatutDemandeStaff>('all');
  readonly compteurs = input<Record<FiltreStatutDemandeStaff, number>>({
    all: 0,
    en_attente: 0,
    acceptee: 0,
    disponible: 0,
    refusee: 0,
    annulee: 0
  });

  readonly changementFiltre = output<FiltreStatutDemandeStaff>();

  readonly onglets = computed<readonly OngletStatutDemandeStaff[]>(() => [
    { valeur: 'all', libelle: 'Toutes', compteur: this.compteurs().all },
    { valeur: 'en_attente', libelle: 'En attente', compteur: this.compteurs().en_attente },
    { valeur: 'acceptee', libelle: 'Acceptees', compteur: this.compteurs().acceptee },
    { valeur: 'disponible', libelle: 'Disponibles', compteur: this.compteurs().disponible },
    { valeur: 'refusee', libelle: 'Refusees', compteur: this.compteurs().refusee },
    { valeur: 'annulee', libelle: 'Annulees', compteur: this.compteurs().annulee }
  ]);

  selectionner(filtre: FiltreStatutDemandeStaff): void {
    this.changementFiltre.emit(filtre);
  }
}
