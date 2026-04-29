import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject
} from '@angular/core';
import { AuthStorageService } from '../../../../../core/auth/services/auth-storage.service';

@Component({
  selector: 'app-dashboard-header',
  standalone: true,
  imports: [],
  templateUrl: './dashboard-header.component.html',
  styleUrl: './dashboard-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardHeaderComponent {
  private readonly authStorage = inject(AuthStorageService);

  readonly currentUser = this.authStorage.currentUser;

  // Salutation dynamique selon l'heure locale du navigateur.
  readonly greeting = computed(() => {
    const hour = new Date().getHours();

    if (hour < 12) {
      return 'Bonjour';
    }

    if (hour < 18) {
      return 'Bon après-midi';
    }

    return 'Bonsoir';
  });

  // Nom dynamique de l'utilisateur connecté.
  // On garde le prefixe "Dr." uniquement pour un pharmacien.
  readonly pharmacistName = computed(() => {
    const user = this.currentUser();

    const fullName = [user?.prenom, user?.nom]
      .filter((part): part is string => !!part && part.trim().length > 0)
      .join(' ')
      .trim();

    if (!fullName) {
      return 'Utilisateur';
    }

    return user?.role === 'PHARMACIEN' ? `Dr. ${fullName}` : fullName;
  });
}
