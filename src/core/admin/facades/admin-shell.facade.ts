import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { AdminShellNavItem, AdminShellProfile } from '../models/admin-shell.model';
import { PharmacyValidationFacade } from './pharmacy-validation.facade';

@Injectable({ providedIn: 'root' })
export class AdminShellFacade {
  private readonly router = inject(Router);
  private readonly pharmacyValidationFacade = inject(PharmacyValidationFacade);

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

  private readonly baseNavItems: ReadonlyArray<AdminShellNavItem> = [
    { key: 'dashboard', path: '/admin/dashboard', label: 'Tableau de bord' },
    { key: 'pharmacies', path: '/admin/pharmacies', label: 'Pharmacies' },
    { key: 'reservations', path: '/admin/reservations', label: 'Reservations' },
    { key: 'medications', path: '/admin/medications', label: 'Medicaments' },
    { key: 'users', path: '/admin/users', label: 'Utilisateurs' },
    { key: 'reclamations', path: '/admin/reclamations', label: 'Reclamations' },
    { key: 'statistics', path: '/admin/statistics', label: 'Statistiques' },
    { key: 'rules', path: '/admin/rules', label: 'Regles systeme' }
  ];

  readonly profile = signal<AdminShellProfile>({
    name: 'Admin PharmaLink',
    role: 'Administrateur',
    email: 'admin@pharmalink.com'
  });

  readonly sidebarOpen = computed(() => this.sidebarOpenState());
  readonly profileOpen = computed(() => this.profileOpenState());
  readonly hasNotifications = computed(() => this.notificationsEnabledState());
  readonly navItems = computed<ReadonlyArray<AdminShellNavItem>>(() => {
    const pendingPharmacies = this.pharmacyValidationFacade.statusCounts().EN_ATTENTE;

    return this.baseNavItems.map((item) =>
      item.key === 'pharmacies'
        ? {
            ...item,
            badge: pendingPharmacies > 0 ? String(pendingPharmacies) : undefined
          }
        : item
    );
  });

  readonly activeTitle = computed(() => {
    const currentUrl = this.currentUrlState();
    const activeItem = this.navItems().find(
      (item) => currentUrl === item.path || currentUrl.startsWith(`${item.path}/`)
    );

    return activeItem?.label ?? 'Administration';
  });

  constructor() {
    this.pharmacyValidationFacade.loadPharmacies();
  }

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
