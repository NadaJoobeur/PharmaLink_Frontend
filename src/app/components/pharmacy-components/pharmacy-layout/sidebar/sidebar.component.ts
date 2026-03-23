import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

/** Identifiant d'icône pour chaque entrée de navigation */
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

  /** Contrôle l'état ouvert/fermé sur mobile */
  readonly isOpen = input<boolean>(false);

  /** Émis quand l'utilisateur demande la fermeture du sidebar */
  readonly closeSidebar = output<void>();

  readonly pharmacyName = 'Pharmacie Al Amal';

  readonly navItems: readonly NavItem[] = [
    { label: 'Tableau de bord',   route: '/pharmacy/dashboard',     icon: 'dashboard' },
    { label: 'Réservations',      route: '/pharmacy/reservations',  icon: 'reservations', badge: '3' },
    { label: 'Stock médicaments', route: '/pharmacy/stock',         icon: 'stock' },
    { label: 'Notifications',     route: '/pharmacy/notifications', icon: 'notifications', badge: '2' },
    { label: 'Ma pharmacie',      route: '/pharmacy/settings',      icon: 'pharmacy' },
    { label: 'Assistants',        route: '/pharmacy/assistants',    icon: 'assistants' }
  ];

  onNavigate(): void {
    this.closeSidebar.emit();
  }

  onClose(): void {
    this.closeSidebar.emit();
  }

  logout(): void {
    this.closeSidebar.emit();
    this.router.navigate(['/auth/login']);
  }
}