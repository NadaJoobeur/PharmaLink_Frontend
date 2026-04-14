import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockFilter } from '../../../../../models/stock-alerts.model';

interface StockFilterCounts {
  all: number;
  disponible: number;
  faible: number;
  rupture: number;
}

@Component({
  selector: 'app-stock-filter-tabs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-filter-tabs.component.html',
  styleUrl: './stock-filter-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockFilterTabsComponent {
  readonly activeFilter = input<StockFilter>('all');
  readonly counts = input<StockFilterCounts>({
    all: 0,
    disponible: 0,
    faible: 0,
    rupture: 0
  });

  readonly filterChange = output<StockFilter>();

  readonly filters: Array<{ key: StockFilter; label: string }> = [
    { key: 'all', label: 'Tous' },
    { key: 'disponible', label: 'Disponible' },
    { key: 'faible', label: 'Stock faible' },
    { key: 'rupture', label: 'Rupture' }
  ];

  selectFilter(filter: StockFilter): void {
    this.filterChange.emit(filter);
  }

  getCount(filter: StockFilter): number {
    return this.counts()[filter];
  }

  isActive(filter: StockFilter): boolean {
    return this.activeFilter() === filter;
  }
}