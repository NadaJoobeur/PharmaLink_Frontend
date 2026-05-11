import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

// Affiche un bandeau discret pour proposer l activation des notifications push.
@Component({
  selector: 'app-push-activation-banner',
  standalone: true,
  templateUrl: './push-activation-banner.component.html',
  styleUrl: './push-activation-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PushActivationBannerComponent {
  readonly busy = input<boolean>(false);

  readonly activate = output<void>();
  readonly dismiss = output<void>();
}
