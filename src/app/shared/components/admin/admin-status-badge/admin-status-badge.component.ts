import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-admin-status-badge',
  standalone: true,
  templateUrl: './admin-status-badge.component.html',
  styleUrl: './admin-status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminStatusBadgeComponent {
  readonly label = input.required<string>();
  readonly bgClass = input.required<string>();
  readonly textClass = input.required<string>();
}
