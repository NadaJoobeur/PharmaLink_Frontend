import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AdminShellFacade } from '../../../../core/admin/facades/admin-shell.facade';
import { AdminSidebarComponent } from './components/admin-sidebar.component';
import { AdminTopbarComponent } from './components/admin-topbar/admin-topbar.component';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, AdminSidebarComponent, AdminTopbarComponent],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminShellComponent {
  private readonly facade = inject(AdminShellFacade);

  readonly navItems = this.facade.navItems;
  readonly sidebarOpen = this.facade.sidebarOpen;
  readonly sidebarCompact = signal<boolean>(false);
  readonly activeTitle = this.facade.activeTitle;
  readonly profile = this.facade.profile;
  readonly profileOpen = this.facade.profileOpen;
  readonly hasNotifications = this.facade.hasNotifications;
  readonly showOverlay = computed(() => this.sidebarOpen());

  openSidebar(): void {
    if (this.isDesktop()) {
      this.sidebarCompact.update((value) => !value);
      return;
    }

    this.facade.toggleSidebar();
  }

  closeSidebar(): void {
    if (!this.isDesktop()) {
      this.facade.closeSidebar();
    }
  }

  toggleProfile(): void {
    this.facade.toggleProfile();
  }

  closeProfile(): void {
    this.facade.closeProfile();
  }

  logout(): void {
    this.facade.logout();
  }

  private isDesktop(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(min-width: 992px)').matches;
  }
}