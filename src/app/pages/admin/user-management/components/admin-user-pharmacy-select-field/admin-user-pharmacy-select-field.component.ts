import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import {
  AdminUserPharmacyOption,
} from '../../../../../../core/admin/models/admin-user-pharmacy-option.model';
import { PharmacyStatus } from '../../../../../../core/admin/models/pharmacy.model';

const PHARMACY_STATUS_LABELS: Record<PharmacyStatus, string> = {
  EN_ATTENTE: 'En attente',
  APPROUVEE: 'Approuvee',
  ACTIVE: 'Active',
  REFUSEE: 'Refusee',
  SUSPENDUE: 'Suspendue',
};

@Component({
  selector: 'app-admin-user-pharmacy-select-field',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './admin-user-pharmacy-select-field.component.html',
  styleUrl: './admin-user-pharmacy-select-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUserPharmacySelectFieldComponent {
  readonly control = input.required<FormControl<string>>();
  readonly pharmacies = input<ReadonlyArray<AdminUserPharmacyOption>>([]);
  readonly loading = input<boolean>(false);
  readonly label = input<string>('Pharmacie');
  readonly placeholder = input<string>('Selectionner une pharmacie');
  readonly loadingMessage = input<string>('Chargement des pharmacies...');
  readonly emptyMessage = input<string>('Aucune pharmacie disponible.');
  readonly requiredErrorMessage = input<string>('La pharmacie est obligatoire.');
  readonly helperMessage = input<string | null>(null);

  readonly selectedPharmacy = computed(() => {
    const selectedId = Number.parseInt(this.control().value ?? '', 10);

    if (Number.isNaN(selectedId)) {
      return null;
    }

    return this.pharmacies().find((pharmacy) => pharmacy.id === selectedId) ?? null;
  });

  protected showError(): boolean {
    const control = this.control();
    return !!(control.invalid && (control.touched || control.dirty));
  }

  protected buildOptionLabel(pharmacy: AdminUserPharmacyOption): string {
    const parts = [
      pharmacy.name,
      pharmacy.city?.trim() || 'Ville non renseignee',
    ];

    if (pharmacy.activePharmacienFullName?.trim()) {
      parts.push(`Pharmacien actif: ${pharmacy.activePharmacienFullName}`);
    }

    return parts.join(' • ');
  }

  protected getStatusLabel(status: PharmacyStatus): string {
    return PHARMACY_STATUS_LABELS[status];
  }

  protected getPharmacienLabel(pharmacy: AdminUserPharmacyOption): string {
    return pharmacy.activePharmacienFullName?.trim()
      ? `Pharmacien actif : ${pharmacy.activePharmacienFullName}`
      : 'Aucun pharmacien actif principal';
  }
}
