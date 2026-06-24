import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import {
  AssistantPermissionCode,
  CurrentUser,
} from '../../../../../core/auth/models/current-user.model';
import { AuthService } from '../../../../../core/auth/services/auth.service';
import { AuthStorageService } from '../../../../../core/auth/services/auth-storage.service';
import { canAccessPharmacyFeature } from '../../../../../core/auth/utils/pharmacy-feature-access.util';
import { PharmacyReservationService } from '../../../../../core/pharmacy/reservations/services/pharmacy-reservation.service';
import { StatutReservation } from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { PharmacyNotificationService } from '../../../../../core/pharmacy/notifications/services/pharmacy-notification.service';
import { PharmacyApprovisionnementService } from '../../../../../core/pharmacy/approvisionnements/services/pharmacy-approvisionnement.service';

export type NavIcon =
  | 'dashboard'
  | 'reservations'
  | 'stock'
  | 'notifications'
  | 'reclamations'
  | 'approvisionnements'
  | 'pharmacy'
  | 'assistants'
  | 'profile';

export interface NavItem {
  readonly label: string;
  readonly route: string;
  readonly icon: NavIcon;
  readonly badge?: string;
}

// Gere la navigation laterale pharmacie et son affichage compact.
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly authStorage = inject(AuthStorageService);
  private readonly reservationService = inject(PharmacyReservationService);
  private readonly notificationService = inject(PharmacyNotificationService);
  private readonly approvisionnementService = inject(PharmacyApprovisionnementService);

  readonly isOpen = input<boolean>(false);
  readonly isCompact = input<boolean>(false);
  readonly closeSidebar = output<void>();
  readonly sidebarToggle = output<void>();

  readonly currentUser = this.authStorage.currentUser;

  // Compteur dynamique des reservations en attente.
  private readonly _compteurEnAttente = signal(0);
  // Compteur dynamique des approvisionnements en attente.
  private readonly _compteurApproEnAttente = signal(0);
  // Compteur dynamique des notifications non lues.
  private readonly _unreadNotifCount = signal(0);

  constructor() {
    if (canAccessPharmacyFeature(this.currentUser(), 'RESERVATIONS')) {
      this.reservationService.getAll()
        .pipe(takeUntilDestroyed())
        .subscribe((reservations) => {
          const compteur = reservations.filter(
            (reservation) => reservation.statut === StatutReservation.EnAttente
          ).length;

          this._compteurEnAttente.set(compteur);
        });
    }

    if (canAccessPharmacyFeature(this.currentUser(), 'APPROVISIONNEMENTS')) {
      this.approvisionnementService.getDemandes()
        .pipe(takeUntilDestroyed())
        .subscribe({
          next: (demandes) => {
            const compteur = demandes.filter(
              (demande) => demande.statut === 'en_attente'
            ).length;

            this._compteurApproEnAttente.set(compteur);
          },
          error: () => {
            this._compteurApproEnAttente.set(0);
          }
        });
    }

    this.notificationService.getAll()
      .pipe(takeUntilDestroyed())
      .subscribe((notifications) => {
        const count = notifications.filter((notification) => !notification.isRead).length;
        this._unreadNotifCount.set(count);
      });
  }

  // Items de navigation de base avec badges dynamiques.
  private readonly tousLesNavItems: readonly NavItem[] = [
    { label: 'Tableau de bord', route: '/pharmacy/dashboard', icon: 'dashboard' },
    { label: 'Reservations', route: '/pharmacy/reservations', icon: 'reservations' },
    { label: 'Stock', route: '/pharmacy/stock', icon: 'stock' },
    { label: 'Notifications', route: '/pharmacy/notifications', icon: 'notifications' },
    { label: 'Reclamations', route: '/pharmacy/reclamations', icon: 'reclamations' },
    { label: 'Approvisionnements', route: '/pharmacy/approvisionnements', icon: 'approvisionnements' },
    { label: 'Ma pharmacie', route: '/pharmacy/settings', icon: 'pharmacy' },
    { label: 'Profil', route: '/pharmacy/staff-profile', icon: 'profile' },
    { label: 'Assistants', route: '/pharmacy/assistants', icon: 'assistants' },
  ];

  readonly navItems = computed(() => {
    const user = this.currentUser();
    const compteur = this._compteurEnAttente();
    const compteurAppro = this._compteurApproEnAttente();
    const unreadNotifs = this._unreadNotifCount();

    const items = this.tousLesNavItems.map((item) => {
      if (item.route === '/pharmacy/reservations') {
        return { ...item, badge: compteur > 0 ? String(compteur) : undefined };
      }

      if (item.route === '/pharmacy/notifications') {
        return { ...item, badge: unreadNotifs > 0 ? String(unreadNotifs) : undefined };
      }

      if (item.route === '/pharmacy/approvisionnements') {
        return { ...item, badge: compteurAppro > 0 ? String(compteurAppro) : undefined };
      }

      return item;
    });

    if (!user) {
      return [] as readonly NavItem[];
    }

    if (user.role === 'PHARMACIEN') {
      return items;
    }

    if (user.role !== 'ASSISTANT') {
      return items;
    }

    return items.filter((item) => {
      if (item.route === '/pharmacy/dashboard') return true;
      if (item.route === '/pharmacy/staff-profile') return true;
      if (item.route === '/pharmacy/reservations') return canAccessPharmacyFeature(user, 'RESERVATIONS');
      if (item.route === '/pharmacy/stock') return canAccessPharmacyFeature(user, 'STOCK');
      if (item.route === '/pharmacy/notifications') return this.aPermission(user.permissions, 'NOTIFICATIONS');
      if (item.route === '/pharmacy/reclamations') return canAccessPharmacyFeature(user, 'RECLAMATIONS');
      if (item.route === '/pharmacy/approvisionnements') return canAccessPharmacyFeature(user, 'APPROVISIONNEMENTS');

      return false;
    });
  });

  onSidebarToggle(): void {
    this.sidebarToggle.emit();
  }

  onNavigate(): void {
    this.closeSidebar.emit();
  }

  onClose(): void {
    this.closeSidebar.emit();
  }

  // Coupe le flux notifications puis lance le logout commun.
  logout(): void {
    this.notificationService.disconnect();
    this.authService.logout();
    this.closeSidebar.emit();
    void this.router.navigate(['/auth/login']);
  }

  private aPermission(
    permissions: AssistantPermissionCode[],
    attendue: AssistantPermissionCode
  ): boolean {
    return permissions.includes(attendue);
  }
}
