import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type AdminBannerType = 'success' | 'warning' | 'error';

@Component({
  selector: 'app-admin-alert-banner',
  standalone: true,
  templateUrl: './admin-alert-banner.component.html',
  styleUrl: './admin-alert-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminAlertBannerComponent {
  readonly type = input<AdminBannerType>('success');
  readonly message = input.required<string>();

  readonly hostClass = computed(() => {
    switch (this.type()) {
      case 'warning':
        return 'admin-alert-banner admin-alert-banner--warning';
      case 'error':
        return 'admin-alert-banner admin-alert-banner--error';
      default:
        return 'admin-alert-banner admin-alert-banner--success';
    }
  });
}
