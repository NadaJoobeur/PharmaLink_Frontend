// Gere la navigation laterale admin et son affichage compact.
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  Bell,
  Building2,
  Cog,
  Clock3,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareWarning,
  LucideAngularModule,
  Stethoscope,
  Users,
  BarChart3,
  User
} from 'lucide-angular';

import { AdminShellMenuKey, AdminShellNavItem } from '../../../../../core/admin/models/admin-shell.model';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    LucideAngularModule
  ],
  templateUrl: './admin-sidebar.component.html',
  styleUrl: './admin-sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminSidebarComponent {
  readonly items = input.required<ReadonlyArray<AdminShellNavItem>>();
  readonly isOpen = input<boolean>(false);
  readonly isCompact = input<boolean>(false);

  readonly menuClose = output<void>();
  readonly itemSelected = output<void>();
  readonly logout = output<void>();
  readonly sidebarToggle = output<void>();

  readonly menuIcon = Menu;
  readonly logoutIcon = LogOut;

  onNavigate(): void {
    this.itemSelected.emit();
  }

  onClose(): void {
    this.menuClose.emit();
  }

  onToggleSidebar(): void {
    this.sidebarToggle.emit();
  }

  onLogout(): void {
    this.menuClose.emit();
    this.logout.emit();
  }

  iconFor(key: AdminShellMenuKey): typeof LayoutDashboard {
    switch (key) {
      case 'dashboard':
        return LayoutDashboard;
      case 'pharmacies':
        return Building2;
      case 'reservations':
        return Clock3;
      case 'medications':
        return Stethoscope;
      case 'users':
        return Users;
      case 'reclamations':
        return MessageSquareWarning;
      case 'statistics':
        return BarChart3;
      case 'rules':
        return Cog;
      case 'settings':
        return User;
      default:
        return Bell;
    }
  }
}
