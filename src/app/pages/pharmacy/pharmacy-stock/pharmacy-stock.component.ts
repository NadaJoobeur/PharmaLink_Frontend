import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StockFacade } from './stock.facade';
import { StockAlertBannerComponent } from '../../../components/pharmacy-components/pharmacy-stock-components/stock-alert-banner/stock-alert-banner.component';
import { StockSearchFilterBarComponent } from '../../../components/pharmacy-components/pharmacy-stock-components/stock-search-filter-bar/stock-search-filter-bar.component';
import { StockFilterTabsComponent } from '../../../components/pharmacy-components/pharmacy-stock-components/stock-filter-tabs/stock-filter-tabs.component';
import { StockTableComponent } from '../../../components/pharmacy-components/pharmacy-stock-components/stock-table/stock-table.component';
import { StockDetailModalComponent } from '../../../components/pharmacy-components/pharmacy-stock-components/stock-detail-modal/stock-detail-modal.component';
import { StockDeleteConfirmModalComponent } from '../../../components/pharmacy-components/pharmacy-stock-components/stock-delete-confirm-modal/stock-delete-confirm-modal.component';
import { StockFormModalComponent } from '../../../components/pharmacy-components/pharmacy-stock-components/stock-form-modal/stock-form-modal.component';
import { ActionSuccessBannerComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/action-success-banner/action-success-banner.component';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';

@Component({
  selector: 'app-pharmacy-stock',
  standalone: true,
  imports: [
    StockAlertBannerComponent,
    StockSearchFilterBarComponent,
    StockFilterTabsComponent,
    StockTableComponent,
    StockDetailModalComponent,
    StockDeleteConfirmModalComponent,
    StockFormModalComponent,
    ActionSuccessBannerComponent,
  ],
  templateUrl: './pharmacy-stock.component.html',
  styleUrl: './pharmacy-stock.component.scss',
  providers: [StockFacade],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyStockComponent implements OnInit {
  readonly facade = inject(StockFacade);
  private readonly titleService = inject(PageTitleService);
  // Route injectee pour lire le parametre ?search= transmis depuis la réservation.
  private readonly route = inject(ActivatedRoute);

  ngOnInit(): void {
    this.facade.loadAll();
    this.titleService.set('Stock m\u00e9dicaments');
    // Pre-remplit la recherche si on arrive depuis un clic sur un medicament.
    const recherche = this.route.snapshot.queryParamMap.get('search');
    if (recherche) this.facade.setSearchTerm(recherche);
  }
}
