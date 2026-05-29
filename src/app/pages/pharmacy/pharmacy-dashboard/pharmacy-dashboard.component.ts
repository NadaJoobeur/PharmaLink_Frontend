import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';
import { AuthStorageService } from '../../../../core/auth/services/auth-storage.service';
import { canAccessPharmacyFeature } from '../../../../core/auth/utils/pharmacy-feature-access.util';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';
import { StockAlertItem } from '../../../../core/pharmacy/stock/models/stock.model';
import { PharmacyStockService } from '../../../../core/pharmacy/stock/services/pharmacy-stock.service';
import {
  Reservation,
  StatutReservation
} from '../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { PharmacyReservationService } from '../../../../core/pharmacy/reservations/services/pharmacy-reservation.service';

import { DashboardHeaderComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/dashboard-header/dashboard-header.component';
import { DashboardReservationListComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/dashboard-reservation-list/dashboard-reservation-list.component';
import { NotifPanelComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/notif-panel/notif-panel.component';
import { StockAlertsComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/stock-alerts/stock-alerts.component';
import { AlertReclamationsComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/alert-reclamations/alert-reclamations.component';
import {
  ReservationLifecycleCardComponent,
  LifecycleSlice,
} from '../../../components/pharmacy-components/pharmacy-dashboard-components/reservation-lifecycle-card/reservation-lifecycle-card.component';
import {
  DayStats,
  WeeklyActivityChartComponent
} from '../../../components/pharmacy-components/pharmacy-dashboard-components/weekly-activity-chart/weekly-activity-chart.component';

@Component({
  selector: 'app-pharmacy-dashboard',
  standalone: true,
  imports: [
    DashboardHeaderComponent,
    DashboardReservationListComponent,
    NotifPanelComponent,
    StockAlertsComponent,
    AlertReclamationsComponent,
    ReservationLifecycleCardComponent,
    WeeklyActivityChartComponent
  ],
  templateUrl: './pharmacy-dashboard.component.html',
  styleUrl: './pharmacy-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyDashboardComponent implements OnInit {
  private readonly titleService = inject(PageTitleService);
  private readonly authStorage = inject(AuthStorageService);
  private readonly reservationService = inject(PharmacyReservationService);
  private readonly pharmacyStockService = inject(PharmacyStockService);

  readonly reservations = signal<Reservation[]>([]);
  readonly stockAlerts = signal<StockAlertItem[]>([]);
  readonly selectedLifecycleDate = signal<Date>(this.startOfDay(new Date()));
  readonly currentUser = this.authStorage.currentUser;
  readonly canViewReservations = computed(() =>
    canAccessPharmacyFeature(this.currentUser(), 'RESERVATIONS')
  );
  readonly canViewStock = computed(() =>
    canAccessPharmacyFeature(this.currentUser(), 'STOCK')
  );
  readonly canViewNotifications = computed(() =>
    canAccessPharmacyFeature(this.currentUser(), 'NOTIFICATIONS')
  );
  readonly canViewReclamations = computed(() =>
    canAccessPharmacyFeature(this.currentUser(), 'RECLAMATIONS')
  );

  readonly pendingCount = computed(() =>
    this.reservations().filter((r) => r.statut === StatutReservation.EnAttente).length
  );

  readonly confirmedCount = computed(() =>
    this.reservations().filter((r) => r.statut === StatutReservation.Confirmee).length
  );

  readonly recoveredCount = computed(() =>
    this.reservations().filter((r) => r.statut === StatutReservation.Recuperee).length
  );

  readonly expiredCount = computed(() =>
    this.reservations().filter((r) => r.statut === StatutReservation.Expiree).length
  );

  readonly totalCount = computed(() => this.reservations().length);

  readonly dailyLifecycleSlices = computed<LifecycleSlice[]>(() => {
    const selectedDay = this.selectedLifecycleDate();

    const counts = {
      pending: 0,
      confirmed: 0,
      retrieved: 0,
      refused: 0,
      expired: 0,
      cancelled: 0
    };

    for (const reservation of this.reservations()) {
      if (this.isSameDay(reservation.createdAt, selectedDay)) {
        counts.pending += 1;
      }

      if (reservation.confirmedAt && this.isSameDay(reservation.confirmedAt, selectedDay)) {
        counts.confirmed += 1;
      }

      if (
        reservation.statut === StatutReservation.Recuperee &&
        this.isSameDay(reservation.updatedAt, selectedDay)
      ) {
        counts.retrieved += 1;
      }

      if (
        reservation.statut === StatutReservation.Refusee &&
        this.isSameDay(reservation.updatedAt, selectedDay)
      ) {
        counts.refused += 1;
      }

      if (
        reservation.statut === StatutReservation.Expiree &&
        this.isSameDay(reservation.updatedAt, selectedDay)
      ) {
        counts.expired += 1;
      }

      if (
        reservation.statut === StatutReservation.Annulee &&
        this.isSameDay(reservation.updatedAt, selectedDay)
      ) {
        counts.cancelled += 1;
      }
    }

    return [
      { name: 'En attente', value: counts.pending, color: '#F59E0B' },
      { name: 'Confirmees', value: counts.confirmed, color: '#3B82F6' },
      { name: 'Récupérées', value: counts.retrieved, color: '#10B981' },
            { name: 'Refusees', value: counts.refused, color: '#DC2626' },
      { name: 'Expirées', value: counts.expired, color: '#F87171' },
      { name: 'Annulees', value: counts.cancelled, color: '#CBD5E1' }
    ];
  });

  readonly dailyLifecycleTotal = computed(() =>
    this.dailyLifecycleSlices().reduce((sum, slice) => sum + slice.value, 0)
  );

  readonly dailyLifecycleLabel = computed(() =>
    this.formatLifecycleDayLabel(this.selectedLifecycleDate())
  );

  readonly dailyLifecycleDateValue = computed(() =>
    this.toDateInputValue(this.selectedLifecycleDate())
  );

  readonly weekStats = computed<DayStats[]>(() => this.buildWeekStats(this.reservations()));

  ngOnInit(): void {
    this.titleService.set('Tableau de bord');

    if (this.canViewReservations()) {
      this.reservationService.getAll().subscribe({
        next: (data) => {
          this.reservations.set([...data]);
        },
        error: () => {
          this.reservations.set([]);
        }
      });
    }

    if (this.canViewStock()) {
      this.pharmacyStockService.getAlerts().subscribe({
        next: (items) => {
          this.stockAlerts.set(items);
        },
        error: () => {
          this.stockAlerts.set([]);
        }
      });
    }
  }

  setLifecycleDate(value: string): void {
    if (!value) {
      return;
    }

    const parsed = new Date(`${value}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) {
      return;
    }

    this.selectedLifecycleDate.set(this.startOfDay(parsed));
  }

  resetLifecycleDayToToday(): void {
    this.selectedLifecycleDate.set(this.startOfDay(new Date()));
  }

  private buildWeekStats(reservations: ReadonlyArray<Reservation>): DayStats[] {
    const labels = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const startOfWeek = this.getStartOfWeek(new Date());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    const stats: DayStats[] = labels.map((day) => ({
      day,
      recuperees: 0,
      expireesAnnulees: 0
    }));

    for (const reservation of reservations) {
      const effectiveDateIso = this.resolveWeeklyChartDate(reservation);

      if (!effectiveDateIso) {
        continue;
      }

      const effectiveDate = new Date(effectiveDateIso);

      if (Number.isNaN(effectiveDate.getTime())) {
        continue;
      }

      if (effectiveDate < startOfWeek || effectiveDate >= endOfWeek) {
        continue;
      }

      const dayIndex = Math.floor(
        (this.startOfDay(effectiveDate).getTime() - startOfWeek.getTime()) / 86400000
      );

      if (dayIndex < 0 || dayIndex > 6) {
        continue;
      }

      if (reservation.statut === StatutReservation.Recuperee) {
        stats[dayIndex].recuperees += 1;
        continue;
      }

      if (
        reservation.statut === StatutReservation.Expiree ||
        reservation.statut === StatutReservation.Annulee
      ) {
        stats[dayIndex].expireesAnnulees += 1;
      }
    }

    return stats;
  }

  private resolveWeeklyChartDate(reservation: Reservation): string | null {
    if (reservation.statut === StatutReservation.Recuperee) {
      return reservation.updatedAt;
    }

    if (
      reservation.statut === StatutReservation.Expiree ||
      reservation.statut === StatutReservation.Annulee
    ) {
      return reservation.updatedAt;
    }

    return null;
  }

  private isSameDay(dateIso: string, reference: Date): boolean {
    const date = new Date(dateIso);

    if (Number.isNaN(date.getTime())) {
      return false;
    }

    return (
      date.getFullYear() === reference.getFullYear() &&
      date.getMonth() === reference.getMonth() &&
      date.getDate() === reference.getDate()
    );
  }

  private formatLifecycleDayLabel(date: Date): string {
    const today = this.startOfDay(new Date());
    const yesterday = this.addDays(today, -1);

    if (this.isSameCalendarDay(date, today)) {
      return 'Aujourd hui';
    }

    if (this.isSameCalendarDay(date, yesterday)) {
      return 'Hier';
    }

    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short'
    }).format(date);
  }

  private toDateInputValue(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private isSameCalendarDay(left: Date, right: Date): boolean {
    return (
      left.getFullYear() === right.getFullYear() &&
      left.getMonth() === right.getMonth() &&
      left.getDate() === right.getDate()
    );
  }

  private getStartOfWeek(date: Date): Date {
    const start = this.startOfDay(date);
    const day = start.getDay();
    const diff = day === 0 ? -6 : 1 - day;

    start.setDate(start.getDate() + diff);
    return start;
  }

  private addDays(date: Date, amount: number): Date {
    const next = new Date(date);
    next.setDate(next.getDate() + amount);
    return this.startOfDay(next);
  }

  private startOfDay(date: Date): Date {
    const normalized = new Date(date);
    normalized.setHours(0, 0, 0, 0);
    return normalized;
  }
}

