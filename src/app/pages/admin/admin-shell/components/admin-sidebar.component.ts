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
  readonly isHoverExpanded = signal(false);

  readonly shieldIcon = Shield;
  readonly closeIcon = X;
  readonly logoutIcon = LogOut;

  @HostListener('mouseenter')
  onMouseEnter(): void {
    if (this.isCompact()) {
      this.isHoverExpanded.set(true);
    }
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.isHoverExpanded.set(false);
  }

  isCompact(): boolean {
    return this.isDesktop() && !this.isOpen();
  }

  showOverlay(): boolean {
    return this.isOpen() && !this.isDesktop();
  }

  onNavigate(): void {
    if (!this.isDesktop()) {
      this.itemSelected.emit();
    }
  }

  onClose(): void {
    this.menuClose.emit();
  }

  onLogout(): void {
    if (!this.isDesktop()) {
      this.menuClose.emit();
    }

    this.logout.emit();
  }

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

  private isDesktop(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(min-width: 992px)').matches;
  }
}
