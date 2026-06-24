import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-approvisionnement-page-header',
  standalone: true,
  templateUrl: './approvisionnement-page-header.component.html',
  styleUrl: './approvisionnement-page-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovisionnementPageHeaderComponent {
  readonly title = input<string>('Approvisionnements');
  readonly subtitle = input<string>('Gerez les demandes de vos patients');
}
