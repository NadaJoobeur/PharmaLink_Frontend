import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { catchError, filter, map, of, startWith } from 'rxjs';

import { AuthService } from '../../auth/services/auth.service';
import { AuthStorageService } from '../../auth/services/auth-storage.service';
import { MyProfileService } from '../../myProfile/services/my-profile.service';
import { AdminShellNavItem, AdminShellProfile } from '../models/admin-shell.model';
import { PharmacyValidationFacade } from './pharmacy-validation.facade';
import { ReclamationManagementFacade } from './reclamation-management.facade';

// Gere l etat global du shell admin et sa navigation laterale.
@Injectable({ providedIn: 'root' })
export class AdminShellFacade {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly authStorage = inject(AuthStorageService);
  private readonly myProfileService = inject(MyProfileService);
  private readonly pharmacyValidationFacade = inject(PharmacyValidationFacade);
  private readonly reclamationManagementFacade = inject(ReclamationManagementFacade);

  private readonly profilePhotoUrlState = signal<string | null>(null);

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
    { key: 'reclamations', path: '/admin/reclamations', label: 'Réclamations' },
    { key: 'statistics', path: '/admin/statistics', label: 'Statistiques' },
    { key: 'rules', path: '/admin/rules', label: 'Regles systeme' },
    { key: 'settings', path: '/admin/settings', label: 'Profil' }
  ];

  readonly profile = computed<AdminShellProfile>(() => {
    const currentUser = this.authStorage.currentUser();

    if (!currentUser) {
      return {
        name: 'Administrateur',
        role: 'Administrateur',
        email: '',
        photoPath: null,
        photoUrl: null
      };
    }

    const fullName = [currentUser.prenom?.trim(), currentUser.nom?.trim()]
      .filter(Boolean)
      .join(' ')
      .trim();

    return {
      name: fullName || 'Administrateur',
      role: this.toRoleLabel(currentUser.role),
      email: currentUser.email,
      photoPath: currentUser.photoPath,
      photoUrl: this.profilePhotoUrlState()
    };
  });

  readonly sidebarOpen = computed(() => this.sidebarOpenState());
  readonly profileOpen = computed(() => this.profileOpenState());
  readonly hasNotifications = computed(() => this.notificationsEnabledState());

  readonly navItems = computed<ReadonlyArray<AdminShellNavItem>>(() => {
    const pendingPharmacies = this.pharmacyValidationFacade.statusCounts().EN_ATTENTE;
    const newReclamations = this.reclamationManagementFacade.statusCounts().nouvelle;

    return this.baseNavItems.map((item) => {
      if (item.key === 'pharmacies') {
        return {
          ...item,
          badge: pendingPharmacies > 0 ? String(pendingPharmacies) : undefined
        };
      }

      if (item.key === 'reclamations') {
        return {
          ...item,
          badge: newReclamations > 0 ? String(newReclamations) : undefined
        };
      }

      return item;
    });
  });


  readonly activeTitle = computed(() => {
    const currentUrl = this.currentUrlState();
    const activeItem = this.navItems().find(
      (item) => currentUrl === item.path || currentUrl.startsWith(`${item.path}/`)
    );

    return activeItem?.label ?? 'Administration';
  });

  constructor() {
  this.authService.refreshCurrentUser();
  this.pharmacyValidationFacade.loadPharmacies();
  this.reclamationManagementFacade.loadReclamations();

  effect(() => {
    const photoPath = this.authStorage.currentUser()?.photoPath ?? null;

    if (!photoPath) {
      const prev = this.profilePhotoUrlState();
      if (prev) URL.revokeObjectURL(prev);
      this.profilePhotoUrlState.set(null);
      return;
    }

    this.myProfileService
      .getProfilePhoto()
      .pipe(catchError(() => of(null)))
      .subscribe((url) => {
        const prev = this.profilePhotoUrlState();
        if (prev) URL.revokeObjectURL(prev);
        this.profilePhotoUrlState.set(url);
      });
  });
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
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  // Convertit le role technique en libelle lisible.
  private toRoleLabel(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'Administrateur';
      case 'PHARMACIEN':
        return 'Pharmacien';
      case 'ASSISTANT':
        return 'Assistant';
      case 'PATIENT':
        return 'Patient';
      default:
        return 'Utilisateur';
    }
  }
}
