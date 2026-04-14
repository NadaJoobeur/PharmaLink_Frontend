import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../../core/auth/services/auth.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TopbarComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly title = input<string>('Tableau de bord');
  readonly subtitle = input<string>('');
  readonly unreadCount = input<number>(0);
  readonly menuToggle = output<void>();

  readonly pharmacistName = 'Dr. Ahmed Ben Ali';
  readonly pharmacistEmail = 'pharmacien.demo@pharmalink.tn';
  readonly pharmacistRole = 'Pharmacien';
  readonly pharmacyName = 'Pharmacie Al Amal';

  readonly profileOpen = signal(false);
  readonly currentDateLabel = this.formatCurrentDate();

  readonly initials = computed(() => {
    const parts = this.pharmacistName.trim().split(' ').filter(Boolean);
    return parts
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? '')
      .join('');
  });

  // Formate la date affichée dans l'en-tête.
  private formatCurrentDate(): string {
    const formatted = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(new Date());

    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  // Ouvre ou ferme le menu latéral.
  onMenuToggle(): void {
    this.menuToggle.emit();
  }

  // Ouvre le menu profil.
  toggleProfileMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.profileOpen.update(value => !value);
  }

  // Ferme le menu profil.
  closeProfileMenu(): void {
    this.profileOpen.set(false);
  }

  // Redirige vers les paramètres pharmacie.
  goToSettings(): void {
    this.closeProfileMenu();
    this.router.navigate(['/pharmacy/settings']);
  }

  // Déconnecte proprement l'utilisateur avant retour au login.
  logout(): void {
    this.closeProfileMenu();
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.closeProfileMenu();
  }
}