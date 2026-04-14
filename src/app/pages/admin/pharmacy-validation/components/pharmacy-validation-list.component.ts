import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Building2, Eye, LucideAngularModule } from 'lucide-angular';

import { PHARMACY_STATUS_LABELS, PHARMACY_STATUS_STYLES } from '../../../../../core/admin/constants/admin-status.constants';
import { Pharmacy } from '../../../../../core/admin/models/pharmacy.model';
import { FormatDatePipe } from '../../../../shared/pipes/format-date.pipe';

// Ce fichier affiche la liste admin des pharmacies en desktop et mobile.
// Il ajuste aussi le badge quand une invitation approuvée est expirée.
@Component({
  selector: 'app-pharmacy-validation-list',
  standalone: true,
  imports: [NgClass, FormatDatePipe, LucideAngularModule],
  templateUrl: './pharmacy-validation-list.component.html',
  styleUrl: './pharmacy-validation-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyValidationListComponent {
  readonly buildingIcon = Building2;
  readonly eyeIcon = Eye;

  readonly pharmacies = input.required<ReadonlyArray<Pharmacy>>();
  readonly view = output<Pharmacy>();

  // Cette méthode retourne le libellé affiché dans le badge de statut.
  // Une invitation expirée est explicitement signalée à l'admin.
  getStatusLabel(pharmacy: Pharmacy): string {
    if (pharmacy.status === 'APPROUVEE' && pharmacy.invitationExpiree) {
      return 'Invitation expirée';
    }

    return PHARMACY_STATUS_LABELS[pharmacy.status];
  }

  // Cette méthode retourne la classe de fond du badge.
  // Une invitation expirée est affichée en rouge pour être visible immédiatement.
  getStatusBgClass(pharmacy: Pharmacy): string {
    if (pharmacy.status === 'APPROUVEE' && pharmacy.invitationExpiree) {
      return 'status-danger-bg';
    }

    return PHARMACY_STATUS_STYLES[pharmacy.status].bgClass;
  }

  // Cette méthode retourne la classe de texte du badge.
  // Elle garde un style simple et cohérent avec les autres statuts.
  getStatusTextClass(pharmacy: Pharmacy): string {
    if (pharmacy.status === 'APPROUVEE' && pharmacy.invitationExpiree) {
      return 'status-danger-text';
    }

    return PHARMACY_STATUS_STYLES[pharmacy.status].textClass;
  }
}