import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

export type NavIcon =
  | 'dashboard'
  | 'reservations'
  | 'stock'
  | 'notifications'
  | 'reclamations'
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

  readonly isOpen       = input<boolean>(false);
  readonly isCompact    = input<boolean>(false);
  readonly closeSidebar = output<void>();

  readonly pharmacyName    = 'Pharmacie Al Amal';
  readonly isHoverExpanded = signal(false);

  readonly navItems: readonly NavItem[] = [
    { label: 'Tableau de bord', route: '/pharmacy/dashboard',    icon: 'dashboard' },
    { label: 'Réservations',    route: '/pharmacy/reservations', icon: 'reservations', badge: '3' },
    { label: 'Stock',           route: '/pharmacy/stock',        icon: 'stock' },
    { label: 'Notifications',  route: '/pharmacy/notifications', icon: 'notifications', badge: '2' },
    { label: 'Réclamations',   route: '/pharmacy/reclamations',  icon: 'reclamations' },
    { label: 'Ma pharmacie',    route: '/pharmacy/settings',     icon: 'pharmacy' },
    { label: 'Assistants',      route: '/pharmacy/assistants',   icon: 'assistants' }
  ];

  @HostListener('mouseenter')
  onMouseEnter(): void {
    if (this.isCompact()) this.isHoverExpanded.set(true);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.isHoverExpanded.set(false);
  }

  onNavigate(): void { this.closeSidebar.emit(); }
  onClose(): void    { this.closeSidebar.emit(); }

  logout(): void {
    this.closeSidebar.emit();
    this.router.navigate(['/auth/login']);
  }
}
