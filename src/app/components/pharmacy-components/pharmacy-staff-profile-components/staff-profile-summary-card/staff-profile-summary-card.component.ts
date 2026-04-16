import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

import { environment } from '../../../../../environments/environment';
import { UserRole } from '../../../../../core/auth/models/current-user.model';

// Affiche le resume d identite du membre du staff avec sa photo de profil optionnelle.
@Component({
  selector: 'app-staff-profile-summary-card',
  standalone: true,
  templateUrl: './staff-profile-summary-card.component.html',
  styleUrl: './staff-profile-summary-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffProfileSummaryCardComponent {
  readonly nom = input.required<string>();
  readonly prenom = input.required<string>();
  readonly email = input.required<string>();
  readonly role = input.required<UserRole>();
  readonly photoPath = input<string | null>(null);
  readonly isUploading = input<boolean>(false);
  readonly uploadError = input<string | null>(null);
  readonly uploadSuccess = input<boolean>(false);

  readonly photoSelected = output<File>();

  readonly fullName = computed(() =>
    [this.prenom().trim(), this.nom().trim()].filter(Boolean).join(' ').trim()
  );

  readonly roleLabel = computed(() => {
    switch (this.role()) {
      case 'PHARMACIEN':
        return 'Pharmacien';
      case 'ASSISTANT':
        return 'Assistant';
      case 'ADMIN':
        return 'Administrateur';
      case 'PATIENT':
        return 'Patient';
      default:
        return 'Utilisateur';
    }
  });

  readonly initials = computed(() =>
    [this.prenom(), this.nom()]
      .map((value) => value.trim())
      .filter(Boolean)
      .slice(0, 2)
      .map((value) => value[0]?.toUpperCase() ?? '')
      .join('')
  );

  readonly photoUrl = computed(() => {
    const path = this.photoPath();
    return path ? `${environment.apiBaseUrl}/uploads/${path}` : null;
  });

  // Emet le fichier image selectionne vers le parent pour lancer l upload.
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];

    if (!file) {
      return;
    }

    this.photoSelected.emit(file);
    input.value = '';
  }
}
