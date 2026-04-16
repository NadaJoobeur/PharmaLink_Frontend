import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  AssistantPermissionCode,
  CurrentUser,
} from '../../../../../core/auth/models/current-user.model';
import { AuthService } from '../../../../../core/auth/services/auth.service';
import { AuthStorageService } from '../../../../../core/auth/services/auth-storage.service';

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
  readonly label: string;
  readonly route: string;
  readonly icon: NavIcon;
  readonly badge?: string;
}

// Affiche la navigation laterale du shell pharmacie selon le role et les permissions.
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly authStorage = inject(AuthStorageService);

  readonly isOpen = input<boolean>(false);
  readonly isCompact = input<boolean>(false);
  readonly closeSidebar = output<void>();

  readonly pharmacyName = 'Pharmacie Al Amal';
  readonly isHoverExpanded = signal(false);
  readonly currentUser = signal<CurrentUser | null>(
    this.authStorage.getCurrentUser()
  );

  readonly allNavItems: readonly NavItem[] = [
    {
      label: 'Tableau de bord',
      route: '/pharmacy/dashboard',
      icon: 'dashboard',
    },
    {
      label: 'Reservations',
      route: '/pharmacy/reservations',
      icon: 'reservations',
      badge: '3',
    },
    {
      label: 'Stock',
      route: '/pharmacy/stock',
      icon: 'stock',
    },
    {
      label: 'Notifications',
      route: '/pharmacy/notifications',
      icon: 'notifications',
      badge: '2',
    },
    {
      label: 'Reclamations',
      route: '/pharmacy/reclamations',
      icon: 'reclamations',
    },
    {
      label: 'Ma pharmacie',
      route: '/pharmacy/settings',
      icon: 'pharmacy',
    },
    {
      label: 'Parametres',
      route: '/pharmacy/staff-profile',
      icon: 'profile',
    },
    {
      label: 'Assistants',
      route: '/pharmacy/assistants',
      icon: 'assistants',
    },
  ];

  readonly navItems = computed(() => {
    const user = this.currentUser();

    if (!user) {
      return [] as readonly NavItem[];
    }

    if (user.role === 'PHARMACIEN') {
      return this.allNavItems;
    }

    if (user.role !== 'ASSISTANT') {
      return this.allNavItems;
    }

    return this.allNavItems.filter((item) => {
      if (item.route === '/pharmacy/dashboard') {
        return true;
      }

      if (item.route === '/pharmacy/staff-profile') {
        return true;
      }

      if (item.route === '/pharmacy/reservations') {
        return this.hasPermission(user.permissions, 'RESERVATIONS');
      }

      if (item.route === '/pharmacy/stock') {
        return this.hasPermission(user.permissions, 'STOCK');
      }

      if (item.route === '/pharmacy/notifications') {
        return this.hasPermission(user.permissions, 'NOTIFICATIONS');
      }

      return false;
    });
  });

  // Ouvre la sidebar compactee au survol sur desktop.
  @HostListener('mouseenter')
  onMouseEnter(): void {
    if (this.isCompact()) {
      this.isHoverExpanded.set(true);
    }
  }

  // Referme la sidebar compactee quand le curseur la quitte.
  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.isHoverExpanded.set(false);
  }

  // Ferme la sidebar apres une navigation.
  onNavigate(): void {
    this.closeSidebar.emit();
  }

  // Ferme explicitement la sidebar mobile.
  onClose(): void {
    this.closeSidebar.emit();
  }

  // Deconnecte l utilisateur puis retourne vers l ecran de connexion.
  logout(): void {
    this.authService.logout();
    this.closeSidebar.emit();
    this.router.navigate(['/auth/login']);
  }

  // Verifie qu une permission assistant attendue est bien presente.
  private hasPermission(
    permissions: AssistantPermissionCode[],
    expected: AssistantPermissionCode
  ): boolean {
    return permissions.includes(expected);
  }
}
