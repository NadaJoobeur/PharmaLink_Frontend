import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-action-success-banner',
  standalone: true,
  templateUrl: './action-success-banner.component.html',
  styleUrl: './action-success-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionSuccessBannerComponent {
  readonly message = input<string>('Action effectuee avec succes');
  readonly subMessage = input<string | null>(
    'Le patient sera notifie automatiquement du changement de statut.'
  );
  readonly closable = input<boolean>(false);
  readonly closed = output<void>();
}
