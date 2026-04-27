import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../../../../core/auth/services/auth.service';
import { AuthStorageService } from '../../../../../core/auth/services/auth-storage.service';
import { UserRole } from '../../../../../core/auth/models/current-user.model';
import { MyProfileService } from '../../../../../core/myProfile/services/my-profile.service';

// Affiche la barre superieure du shell pharmacie avec acces rapide au profil et aux actions globales.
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
  private readonly authStorage = inject(AuthStorageService);
  private readonly myProfileService = inject(MyProfileService);

  private readonly profilePhotoUrlState = signal<string | null>(null);

  readonly title = input<string>('Tableau de bord');
  readonly subtitle = input<string>('');
  readonly unreadCount = input<number>(0);
  readonly menuToggle = output<void>();

  readonly currentUser = this.authStorage.currentUser;
  readonly profileOpen = signal(false);
  readonly currentDateLabel = this.formatCurrentDate();

  readonly pharmacistName = computed(() => {
    const user = this.currentUser();
    const fullName = [user?.prenom, user?.nom]
      .filter((part): part is string => !!part && part.trim().length > 0)
      .join(' ')
      .trim();

    return fullName || 'Utilisateur';
  });

  readonly pharmacistEmail = computed(() => {
    return this.currentUser()?.email ?? '';
  });

  readonly pharmacistRole = computed(() => {
    return this.toRoleLabel(this.currentUser()?.role ?? null);
  });

  readonly pharmacyName = computed(() => {
    const name = this.currentUser()?.pharmacyName;
    return name && name.trim().length > 0 ? name.trim() : '';
  });

  readonly profilePhotoUrl = computed(() => this.profilePhotoUrlState());

  readonly initials = computed(() => {
    const parts = this.pharmacistName().trim().split(' ').filter(Boolean);
    return parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  });

  constructor() {
    this.authService.refreshCurrentUser();

    // Recharge le blob de photo via JWT chaque fois que le photoPath du currentUser change.
    effect(() => {
      const photoPath = this.currentUser()?.photoPath ?? null;

      if (!photoPath) {
        const prev = this.profilePhotoUrlState();
        if (prev) URL.revokeObjectURL(prev);
        this.profilePhotoUrlState.set(null);
        return;
      }

      this.myProfileService
        .getProfilePhoto()
        .pipe(catchError(() => of(null)))
        .subscribe((url) => {
          const prev = this.profilePhotoUrlState();
          if (prev) URL.revokeObjectURL(prev);
          this.profilePhotoUrlState.set(url);
        });
    });
  }

  // Formate la date affichee dans l en tete.
  private formatCurrentDate(): string {
    const formatted = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(new Date());

    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  // Convertit le role backend en libelle lisible.
  private toRoleLabel(role: UserRole | null): string {
    switch (role) {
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
  }

  // Ouvre ou ferme le menu lateral.
  onMenuToggle(): void {
    this.menuToggle.emit();
  }

  // Ouvre le menu profil.
  toggleProfileMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.profileOpen.update((value) => !value);
  }

  // Ferme le menu profil.
  closeProfileMenu(): void {
    this.profileOpen.set(false);
  }

  // Redirige vers la page de profil personnel du staff connecte.
  goToStaffProfile(): void {
    this.closeProfileMenu();
    this.router.navigate(['/pharmacy/staff-profile']);
  }

  // Deconnecte proprement l utilisateur avant retour au login.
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
