import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-action-success-banner',
  standalone: true,
  templateUrl: './action-success-banner.component.html',
  styleUrl: './action-success-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionSuccessBannerComponent {
  readonly message      = input<string>('Action effectuée avec succès');
  readonly subMessage   = input<string>('Le patient sera notifié automatiquement du changement de statut.');
}

