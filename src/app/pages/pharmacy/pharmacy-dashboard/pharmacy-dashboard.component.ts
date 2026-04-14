import {
  ChangeDetectionStrategy, Component, OnInit,
  computed, inject, signal
} from '@angular/core';
import { PageTitleService } from '../../../../services/page-title.service';
import { ReservationService } from '../../../../services/reservation.service';
import { StockService } from '../../../../services/stock.service';
import { Reservation, ReservationStatus } from '../../../../models/reservation.model';
import { StockAlertItem } from '../../../../models/stock-alerts.model';

import { DashboardHeaderComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/dashboard-header/dashboard-header.component';
import { DashboardReservationListComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/dashboard-reservation-list/dashboard-reservation-list.component';
import { NotifPanelComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/notif-panel/notif-panel.component';
import { StockAlertsComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/stock-alerts/stock-alerts.component';
import {
  ReservationLifecycleCardComponent,
  LifecycleSlice,
} from '../../../components/pharmacy-components/pharmacy-dashboard-components/reservation-lifecycle-card/reservation-lifecycle-card.component';
import { DayStats, WeeklyActivityChartComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/weekly-activity-chart/weekly-activity-chart.component';
@Component({
  selector: 'app-pharmacy-dashboard',
  standalone: true,
  imports: [
    DashboardHeaderComponent,
    DashboardReservationListComponent,
    NotifPanelComponent,
    StockAlertsComponent,
    ReservationLifecycleCardComponent, WeeklyActivityChartComponent
  ],
  templateUrl: './pharmacy-dashboard.component.html',
  styleUrl: './pharmacy-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyDashboardComponent implements OnInit {

  private readonly titleService       = inject(PageTitleService);
  private readonly reservationService = inject(ReservationService);
  private readonly stockService       = inject(StockService);

  readonly reservations = signal<Reservation[]>([]);
  readonly stock        = signal<StockAlertItem[]>([]);

  readonly pendingCount   = computed(() =>
    this.reservations().filter(r => r.status === ReservationStatus.EnAttente).length);
  readonly confirmedCount = computed(() =>
    this.reservations().filter(r => r.status === ReservationStatus.Confirmee).length);
  readonly recoveredCount = computed(() =>
    this.reservations().filter(r => r.status === ReservationStatus.Recuperee).length);
  readonly expiredCount   = computed(() =>
    this.reservations().filter(r => r.status === ReservationStatus.Expiree).length);
  readonly totalCount     = computed(() => this.reservations().length);

  readonly lifecycleSlices = computed<LifecycleSlice[]>(() => [
    { name: 'Confirmées', value: this.confirmedCount(), color: '#10B981' },
    { name: 'Récupérées', value: this.recoveredCount(), color: '#3B82F6' },
    { name: 'Expirées',   value: this.expiredCount(),   color: '#F87171' },
  ]);
  // mock data semaine — à remplacer par le backend
readonly weekStats: DayStats[] = [
  { day: 'Lun', confirmees: 5, refusees: 1 },
  { day: 'Mar', confirmees: 8, refusees: 2 },
  { day: 'Mer', confirmees: 4, refusees: 1 },
  { day: 'Jeu', confirmees: 9, refusees: 3 },
  { day: 'Ven', confirmees: 6, refusees: 0 },
  { day: 'Sam', confirmees: 3, refusees: 1 },
  { day: 'Dim', confirmees: 2, refusees: 0 },
];

  ngOnInit(): void {
    this.titleService.set('Tableau de bord');
    this.reservationService.getAll().subscribe(data => this.reservations.set([...data]));
    this.stockService.getAll().subscribe(data => this.stock.set(data));
  }
}