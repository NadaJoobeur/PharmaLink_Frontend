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
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  AssistantPermissionCode,
  CurrentUser
} from '../../../../core/auth/models/current-user.model';
import { AuthService } from '../../../../core/auth/services/auth.service';
import { AuthStorageService } from '../../../../core/auth/services/auth-storage.service';

export type NavIcon =
  | 'dashboard'
  | 'reservations'
  | 'stock'
  | 'notifications'
  | 'pharmacy'
  | 'assistants';

export interface NavItem {
  readonly label: string;
  readonly route: string;
  readonly icon: NavIcon;
  readonly badge?: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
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
  readonly currentUser = signal<CurrentUser | null>(this.authStorage.getCurrentUser());

  private readonly allNavItems: readonly NavItem[] = [
    { label: 'Tableau de bord', route: '/pharmacy/dashboard', icon: 'dashboard' },
    { label: 'Réservations', route: '/pharmacy/reservations', icon: 'reservations', badge: '3' },
    { label: 'Stock', route: '/pharmacy/stock', icon: 'stock' },
    { label: 'Notifications', route: '/pharmacy/notifications', icon: 'notifications', badge: '2' },
    { label: 'Ma pharmacie', route: '/pharmacy/settings', icon: 'pharmacy' },
    { label: 'Assistants', route: '/pharmacy/assistants', icon: 'assistants' }
  ];

  // Filtre le menu selon le rôle et les permissions de l'utilisateur connecté.
  readonly navItems = computed(() => {
    const user = this.currentUser();

    if (!user) {
      return [];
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

      if (item.route === '/pharmacy/reservations') {
        return this.hasPermission(user.permissions, 'RESERVATIONS');
      }

      if (item.route === '/pharmacy/stock') {
        return this.hasPermission(user.permissions, 'STOCK');
      }

      if (item.route === '/pharmacy/notifications') {
        return this.hasPermission(user.permissions, 'NOTIFICATIONS');
      }

      // Les pages settings et assistants restent réservées au pharmacien.
      return false;
    });
  });

  @HostListener('mouseenter')
  onMouseEnter(): void {
    if (this.isCompact()) this.isHoverExpanded.set(true);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.isHoverExpanded.set(false);
  }

  onNavigate(): void {
    this.closeSidebar.emit();
  }

  onClose(): void {
    this.closeSidebar.emit();
  }

  logout(): void {
    this.authService.logout();
    this.closeSidebar.emit();
    this.router.navigate(['/auth/login']);
  }

  private hasPermission(
    permissions: AssistantPermissionCode[],
    expected: AssistantPermissionCode
  ): boolean {
    return permissions.includes(expected);
  }
}
