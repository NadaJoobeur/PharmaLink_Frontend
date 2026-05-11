// Barre superieure du shell pharmacie : profil, notifications dynamiques, titre.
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
import { PharmacyNotificationService } from '../../../../../core/pharmacy/notifications/services/pharmacy-notification.service';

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
  private readonly notificationService = inject(PharmacyNotificationService);

  private readonly profilePhotoUrlState = signal<string | null>(null);
  private lastLoadedPhotoPath: string | null = null;

  readonly title = input<string>('Tableau de bord');
  readonly subtitle = input<string>('');
  readonly menuToggle = output<void>();

  readonly currentUser = this.authStorage.currentUser;
  readonly profileOpen = signal(false);
  readonly currentDateLabel = this.formatCurrentDate();
  readonly unreadCount = this.notificationService.unreadCount;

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
    this.notificationService.initialize();

    effect(
      (onCleanup) => {
        const photoPath = this.currentUser()?.photoPath ?? null;

        if (!photoPath) {
          const previousUrl = this.profilePhotoUrlState();

          if (previousUrl) {
            URL.revokeObjectURL(previousUrl);
          }

          this.lastLoadedPhotoPath = null;
          this.profilePhotoUrlState.set(null);
          return;
        }

        if (photoPath === this.lastLoadedPhotoPath) {
          return;
        }

        const subscription = this.myProfileService
          .getProfilePhoto()
          .pipe(
            catchError((err) => {
              console.warn('[Topbar] getProfilePhoto failed — photo will not display.', err);
              return of(null);
            })
          )
          .subscribe((url) => {
            const previousUrl = this.profilePhotoUrlState();

            if (previousUrl) {
              URL.revokeObjectURL(previousUrl);
            }

            // Si l'URL est null (erreur HTTP), on ne marque pas le chemin comme chargé
            // afin de permettre une nouvelle tentative au prochain changement de signal.
            if (url !== null) {
              this.lastLoadedPhotoPath = photoPath;
            }
            this.profilePhotoUrlState.set(url);
          });

        onCleanup(() => {
          subscription.unsubscribe();
        });
      },
      { allowSignalWrites: true }
    );
  }

  // Formate la date d'en-tete.
  private formatCurrentDate(): string {
    const formatted = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(new Date());
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  // Convertit le role backend en libelle.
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

  // Ouvre ou ferme le menu profil.
  toggleProfileMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.profileOpen.update((value) => !value);
  }

  // Ferme le menu profil.
  closeProfileMenu(): void {
    this.profileOpen.set(false);
  }

  // Ouvre le profil staff.
  goToStaffProfile(): void {
    this.closeProfileMenu();
    this.router.navigate(['/pharmacy/staff-profile']);
  }

  // Deconnecte l'utilisateur courant.
  logout(): void {
    this.closeProfileMenu();
    this.notificationService.disconnect();
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.closeProfileMenu();
  }
}
