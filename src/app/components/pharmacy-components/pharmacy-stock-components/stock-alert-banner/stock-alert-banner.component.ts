import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stock-alert-banner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-alert-banner.component.html',
  styleUrl: './stock-alert-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockAlertBannerComponent {
  readonly ruptureCount = input<number>(0);
  readonly faibleCount = input<number>(0);

  readonly hasAlerts = computed(() => this.ruptureCount() > 0 || this.faibleCount() > 0);

  readonly message = computed(() => {
    const rupture = this.ruptureCount();
    const faible = this.faibleCount();

    if (rupture > 0 && faible > 0) {
      return `${rupture} médicament(s) en rupture et ${faible} en stock faible.`;
    }

    if (rupture > 0) {
      return `${rupture} médicament(s) en rupture de stock.`;
    }

    if (faible > 0) {
      return `${faible} médicament(s) en stock faible.`;
    }

    return 'Aucune alerte de stock.';
  });
}