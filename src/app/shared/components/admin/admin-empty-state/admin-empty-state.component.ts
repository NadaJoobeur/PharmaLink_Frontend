import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-admin-empty-state',
  standalone: true,
  templateUrl: './admin-empty-state.component.html',
  styleUrl: './admin-empty-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminEmptyStateComponent {
  readonly message = input.required<string>();
}
