import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { AuthStorageService } from '../../auth/services/auth-storage.service';
import { PatientAppFacade } from './patient-app.facade';
import { PatientNavItem } from '../models/patient-shell.model';

@Injectable({ providedIn: 'root' })
export class PatientShellFacade {
  private readonly router = inject(Router);
  private readonly authStorage = inject(AuthStorageService);
  private readonly patientAppFacade = inject(PatientAppFacade);

  private readonly mobileMenuOpenState = signal<boolean>(false);

  private readonly currentUrlState = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  readonly navItems: ReadonlyArray<PatientNavItem> = [
    { key: 'home', path: '/patient/home', label: 'Accueil', showInBottomNav: true },
    { key: 'search', path: '/patient/search', label: 'Recherche', showInBottomNav: true },
    { key: 'history', path: '/patient/history', label: 'Historique', showInBottomNav: true },
    {
      key: 'notifications',
      path: '/patient/notifications',
      label: 'Notifications',
      showInBottomNav: true
    },
    { key: 'profile', path: '/patient/profile', label: 'Profil', showInBottomNav: true },
    {
      key: 'claim',
      path: '/patient/submit-claim',
      label: 'R\u00e9clamations',
      showInBottomNav: false
    }
  ];

  readonly mobileMenuOpen = computed(() => this.mobileMenuOpenState());
  readonly unreadCount = computed(() => this.patientAppFacade.unreadCount());
  readonly currentPath = computed(() => this.currentUrlState());

  readonly activeTitle = computed(() => {
    const currentPath = this.currentUrlState();
    const activeItem = this.navItems.find(
      (item) => currentPath === item.path || currentPath.startsWith(`${item.path}/`)
    );

    return activeItem?.label ?? 'Patient';
  });

  toggleMobileMenu(): void {
    this.mobileMenuOpenState.update((value) => !value);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpenState.set(false);
  }

  logout(): void {
    this.mobileMenuOpenState.set(false);
    this.patientAppFacade.resetState();
    this.authStorage.clearAuth();
    this.router.navigate(['/auth/login']);
  }
}
