import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import {
  AssistantPermissionCode,
  CurrentUser,
} from '../../../../../core/auth/models/current-user.model';
import { AuthService } from '../../../../../core/auth/services/auth.service';
import { AuthStorageService } from '../../../../../core/auth/services/auth-storage.service';
import { PharmacyReservationService } from '../../../../../core/pharmacy/reservations/services/pharmacy-reservation.service';
import { StatutReservation } from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';

export type NavIcon =
  | 'dashboard'
  | 'reservations'
  | 'stock'
  | 'notifications'
  | 'reclamations'
  | 'pharmacy'
  | 'assistants'
  | 'profile';

export interface NavItem {
  readonly label:  string;
  readonly route:  string;
  readonly icon:   NavIcon;
  readonly badge?: string;
}

// Gère la navigation latérale pharmacie et son affichage compact.
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {

  private readonly router             = inject(Router);
  private readonly authService        = inject(AuthService);
  private readonly authStorage        = inject(AuthStorageService);
  private readonly reservationService = inject(PharmacyReservationService);

  readonly isOpen    = input<boolean>(false);
  readonly isCompact = input<boolean>(false);
  readonly closeSidebar  = output<void>();
  readonly sidebarToggle = output<void>();

  readonly currentUser = this.authStorage.currentUser;

  // Compteur dynamique des réservations en attente — mis à jour au chargement de la sidebar.
  private readonly _compteurEnAttente = signal(0);

  constructor() {
    // Charge le compteur dès l'initialisation du composant, une seule fois par session.
    this.reservationService.getAll()
      .pipe(takeUntilDestroyed())
      .subscribe(reservations => {
        const compteur = reservations.filter(
          r => r.statut === StatutReservation.EnAttente
        ).length;
        this._compteurEnAttente.set(compteur);
      });
  }

  // Items de navigation — le badge réservations est injecté dynamiquement.
  private readonly tousLesNavItems: readonly NavItem[] = [
    { label: 'Tableau de bord', route: '/pharmacy/dashboard',   icon: 'dashboard'    },
    { label: 'Réservations',    route: '/pharmacy/reservations', icon: 'reservations' },
    { label: 'Stock',           route: '/pharmacy/stock',        icon: 'stock'        },
    { label: 'Notifications',   route: '/pharmacy/notifications',icon: 'notifications', badge: '2' },
    { label: 'Réclamations',    route: '/pharmacy/reclamations', icon: 'reclamations' },
    { label: 'Ma pharmacie',    route: '/pharmacy/settings',     icon: 'pharmacy'     },
    { label: 'Parametres',      route: '/pharmacy/staff-profile',icon: 'profile'      },
    { label: 'Assistants',      route: '/pharmacy/assistants',   icon: 'assistants'   },
  ];

  readonly navItems = computed(() => {
    const user     = this.currentUser();
    const compteur = this._compteurEnAttente();

    // Injecte le badge dynamique sur l'entrée réservations.
    const items = this.tousLesNavItems.map(item =>
      item.route === '/pharmacy/reservations'
        ? { ...item, badge: compteur > 0 ? String(compteur) : undefined }
        : item
    );

    if (!user) return [] as readonly NavItem[];

    if (user.role === 'PHARMACIEN') return items;

    if (user.role !== 'ASSISTANT') return items;

    // Filtre les items selon les permissions de l'assistant.
    return items.filter(item => {
      if (item.route === '/pharmacy/dashboard')      return true;
      if (item.route === '/pharmacy/staff-profile')  return true;
      if (item.route === '/pharmacy/reservations')   return this.aPermission(user.permissions, 'RESERVATIONS');
      if (item.route === '/pharmacy/stock')          return this.aPermission(user.permissions, 'STOCK');
      if (item.route === '/pharmacy/notifications')  return this.aPermission(user.permissions, 'NOTIFICATIONS');
      if (item.route === '/pharmacy/reclamations')   return this.aPermission(user.permissions, 'RECLAMATIONS');
      return false;
    });
  });

  onSidebarToggle(): void { this.sidebarToggle.emit(); }
  onNavigate(): void      { this.closeSidebar.emit();  }
  onClose(): void         { this.closeSidebar.emit();  }

  logout(): void {
    this.authService.logout();
    this.closeSidebar.emit();
    this.router.navigate(['/auth/login']);
  }

  // Vérifie qu'une permission assistant est bien présente.
  private aPermission(
    permissions: AssistantPermissionCode[],
    attendue: AssistantPermissionCode
  ): boolean {
    return permissions.includes(attendue);
  }
}