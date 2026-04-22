import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { AdminShellNavItem, AdminShellProfile } from '../models/admin-shell.model';

@Injectable({ providedIn: 'root' })
export class AdminShellFacade {
  private readonly router = inject(Router);

  private readonly sidebarOpenState = signal<boolean>(false);
  private readonly profileOpenState = signal<boolean>(false);
  private readonly notificationsEnabledState = signal<boolean>(true);

  private readonly currentUrlState = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  readonly navItems: ReadonlyArray<AdminShellNavItem> = [
    { key: 'dashboard', path: '/admin/dashboard', label: 'Tableau de bord' },
    { key: 'pharmacies', path: '/admin/pharmacies', label: 'Pharmacies', badge: '3' },
    { key: 'reservations', path: '/admin/reservations', label: 'Réservations' },
    { key: 'medications', path: '/admin/medications', label: 'Médicaments' },
    { key: 'users', path: '/admin/users', label: 'Utilisateurs' },
    { key: 'reclamations', path: '/admin/reclamations', label: 'Réclamations' },
    { key: 'statistics', path: '/admin/statistics', label: 'Statistiques' },
    { key: 'rules', path: '/admin/rules', label: 'Règles système' }
  ];

  readonly profile = signal<AdminShellProfile>({
    name: 'Admin PharmaLink',
    role: 'Administrateur',
    email: 'admin@pharmalink.com'
  });

  readonly sidebarOpen = computed(() => this.sidebarOpenState());
  readonly profileOpen = computed(() => this.profileOpenState());
  readonly hasNotifications = computed(() => this.notificationsEnabledState());

  readonly activeTitle = computed(() => {
    const currentUrl = this.currentUrlState();
    const activeItem = this.navItems.find(
      (item) => currentUrl === item.path || currentUrl.startsWith(`${item.path}/`)
    );

    return activeItem?.label ?? 'Administration';
  });

  openSidebar(): void {
    this.sidebarOpenState.set(true);
  }

  closeSidebar(): void {
    this.sidebarOpenState.set(false);
  }

  toggleSidebar(): void {
    this.sidebarOpenState.update((value) => !value);
  }

  toggleProfile(): void {
    this.profileOpenState.update((value) => !value);
  }

  closeProfile(): void {
    this.profileOpenState.set(false);
  }

  logout(): void {
    this.profileOpenState.set(false);
    this.sidebarOpenState.set(false);
    this.router.navigate(['/auth/login']);
  }
}
