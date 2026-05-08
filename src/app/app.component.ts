import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PushServiceWorkerService } from '../core/utils/services/push-service-worker.service';
import { PushSubscriptionService } from '../core/utils/services/push-subscription.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private readonly pushServiceWorkerService = inject(PushServiceWorkerService);
  private readonly pushSubscriptionService = inject(PushSubscriptionService);

  title = 'pharmalink';

  constructor() {
    void this.pushServiceWorkerService.register();
    this.pushSubscriptionService.initialize();
  }
}
