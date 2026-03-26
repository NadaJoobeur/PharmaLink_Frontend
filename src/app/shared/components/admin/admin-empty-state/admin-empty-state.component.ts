import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Filter, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-admin-empty-state',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './admin-empty-state.component.html',
  styleUrl: './admin-empty-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminEmptyStateComponent {
  readonly filterIcon = Filter;

  readonly message = input.required<string>();
}
