import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  Bell,
  Building2,
  Cog,
  LayoutDashboard,
  LogOut,
  LucideAngularModule,
  Shield,
  Users,
  X,
  BarChart3
} from 'lucide-angular';

import { AdminShellMenuKey, AdminShellNavItem } from '../../../../core/admin/models/admin-shell.model';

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

  readonly menuClose = output<void>();
  readonly itemSelected = output<void>();
  readonly logout = output<void>();

  readonly shieldIcon = Shield;
  readonly closeIcon = X;
  readonly logoutIcon = LogOut;

  iconFor(key: AdminShellMenuKey): typeof LayoutDashboard {
    switch (key) {
      case 'dashboard':
        return LayoutDashboard;
      case 'pharmacies':
        return Building2;
      case 'users':
        return Users;
      case 'statistics':
        return BarChart3;
      case 'rules':
        return Cog;
      default:
        return Bell;
    }
  }
}
