import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  input,
  output,
  signal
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
  MessageSquareWarning,
  LucideAngularModule,
  Shield,
  Stethoscope,
  Users,
  X,
  BarChart3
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
  readonly isHoverExpanded = signal(false);

  readonly shieldIcon = Shield;
  readonly closeIcon = X;
  readonly logoutIcon = LogOut;

  @HostListener('mouseenter')
  onMouseEnter(): void {
    if (this.isCompact()) this.isHoverExpanded.set(true);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.isHoverExpanded.set(false);
  }

  onNavigate(): void {
    this.itemSelected.emit();
  }

  onClose(): void {
    this.menuClose.emit();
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
      default:
        return Bell;
    }
  }

}