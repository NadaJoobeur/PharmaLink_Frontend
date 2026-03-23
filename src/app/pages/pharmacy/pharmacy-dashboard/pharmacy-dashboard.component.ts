import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { PageTitleService } from '../../../services/page-title.service';
import { DashboardHeaderComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/dashboard-header/dashboard-header.component';
import { StatCardsRowComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/stat-cards-row/stat-cards-row.component';
import { DashboardReservationListComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/dashboard-reservation-list/dashboard-reservation-list.component';
import { NotifPanelComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/notif-panel/notif-panel.component';
import { StockAlertsComponent } from '../../../components/pharmacy-components/pharmacy-dashboard-components/stock-alerts/stock-alerts.component';


@Component({
  selector: 'app-pharmacy-dashboard',
  standalone: true,
  imports: [
    DashboardHeaderComponent,StatCardsRowComponent,
    DashboardReservationListComponent, NotifPanelComponent, StockAlertsComponent
  ],
  templateUrl: './pharmacy-dashboard.component.html',
  styleUrl: './pharmacy-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyDashboardComponent implements OnInit {

  private readonly titleService = inject(PageTitleService);

  ngOnInit(): void {
    this.titleService.set('Tableau de bord');
  }
}