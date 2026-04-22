import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Building2, Eye, LucideAngularModule, Pencil } from 'lucide-angular';

import { PHARMACY_STATUS_LABELS, PHARMACY_STATUS_STYLES } from '../../../../../core/admin/constants/admin-status.constants';
import { Pharmacy } from '../../../../../core/admin/models/pharmacy.model';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';
import { FormatDatePipe } from '../../../../shared/pipes/format-date.pipe';

// Ce fichier affiche la liste admin des pharmacies en desktop et mobile.
@Component({
  selector: 'app-pharmacy-validation-list',
  standalone: true,
  imports: [FormatDatePipe, LucideAngularModule, AdminStatusBadgeComponent],
  templateUrl: './pharmacy-validation-list.component.html',
  styleUrl: './pharmacy-validation-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyValidationListComponent {
  readonly buildingIcon = Building2;
  readonly eyeIcon = Eye;
  readonly editIcon = Pencil;

  readonly pharmacies = input.required<ReadonlyArray<Pharmacy>>();
  readonly view = output<Pharmacy>();
  readonly editRequested = output<Pharmacy>();

  // Cette methode retourne le libelle de statut affiche dans le badge.
  getStatusLabel(pharmacy: Pharmacy): string {
    if (pharmacy.status === 'APPROUVEE' && pharmacy.invitationExpiree) {
      return 'Invitation expiree';
    }

    return PHARMACY_STATUS_LABELS[pharmacy.status];
  }

  // Cette methode retourne la classe de fond du badge de statut.
  getStatusBgClass(pharmacy: Pharmacy): string {
    if (pharmacy.status === 'APPROUVEE' && pharmacy.invitationExpiree) {
      return 'status-danger-bg';
    }

    return PHARMACY_STATUS_STYLES[pharmacy.status].bgClass;
  }

  // Cette methode retourne la classe de texte du badge de statut.
  getStatusTextClass(pharmacy: Pharmacy): string {
    if (pharmacy.status === 'APPROUVEE' && pharmacy.invitationExpiree) {
      return 'status-danger-text';
    }

    return PHARMACY_STATUS_STYLES[pharmacy.status].textClass;
  }

  // Cette methode indique si la pharmacie peut passer en mode edition.
  canEdit(pharmacy: Pharmacy): boolean {
    return pharmacy.status === 'ACTIVE' || pharmacy.status === 'SUSPENDUE';
  }
}
