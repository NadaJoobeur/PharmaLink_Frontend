import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-readonly-banner',
  standalone: true,
  templateUrl: './readonly-banner.component.html',
  styleUrl: './readonly-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReadonlyBannerComponent {}