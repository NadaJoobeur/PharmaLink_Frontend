import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { BiUserActivity } from '../../../../../core/admin/models/bi-statistics.model';

@Component({
  selector: 'app-bi-user-activity',
  standalone: true,
  imports: [],
  templateUrl: './bi-user-activity.component.html',
  styleUrl: './bi-user-activity.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BiUserActivityComponent {
  readonly activity = input.required<BiUserActivity>();

  // Largeur du segment "actif" dans la barre empilée
  activeWidth(active: number, total: number): string {
    if (total === 0) return '0%';
    return `${(active / total) * 100}%`;
  }
}
