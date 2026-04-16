import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

export type StaffProfileSectionIcon = 'user' | 'phone' | 'shield';

// Affiche une carte de section reutilisable pour la page de profil staff.
@Component({
  selector: 'app-staff-profile-section-card',
  standalone: true,
  templateUrl: './staff-profile-section-card.component.html',
  styleUrl: './staff-profile-section-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffProfileSectionCardComponent {
  readonly title = input.required<string>();
  readonly icon = input<StaffProfileSectionIcon>('user');
}


