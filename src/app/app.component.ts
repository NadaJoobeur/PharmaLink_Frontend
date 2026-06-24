import { Component, NgZone, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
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
  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);

  title = 'pharmalink';

  constructor() {
    void this.pushServiceWorkerService.register();
    this.pushSubscriptionService.initialize();
    this.bindPushNotificationClicks();
  }

  // Ecoute les clics push relayés par le service worker quand l application est déjà ouverte.
  private bindPushNotificationClicks(): void {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    navigator.serviceWorker.addEventListener('message', (event: MessageEvent) => {
      const data = event.data;

      if (!data || data.type !== 'open-push-notification' || typeof data.targetUrl !== 'string') {
        return;
      }

      const targetUrl = this.resolvePushNavigationTarget(data);
      if (!targetUrl) {
        return;
      }

      this.zone.run(() => {
        void this.router.navigateByUrl(targetUrl);
      });
    });
  }

  // Transforme une URL absolue du worker en cible Angular interne.
  private extractApplicationTarget(targetUrl: string): string | null {
    try {
      const resolved = new URL(targetUrl, window.location.origin);

      if (resolved.origin !== window.location.origin) {
        return null;
      }

      return `${resolved.pathname}${resolved.search}${resolved.hash}`;
    } catch {
      return null;
    }
  }

  private resolvePushNavigationTarget(data: {
    targetUrl: string;
    role?: unknown;
    notificationType?: unknown;
    referenceId?: unknown;
  }): string | null {
    const role = String(data.role ?? '').trim().toUpperCase();
    const notificationType = String(data.notificationType ?? '').trim().toUpperCase();
    const referenceId = data.referenceId;

    if (
      (role === 'PHARMACIEN' || role === 'ASSISTANT')
      && notificationType === 'APPROVISIONNEMENT_EN_ATTENTE'
      && referenceId != null
    ) {
      return `/pharmacy/approvisionnements?approvisionnementId=${encodeURIComponent(String(referenceId))}`;
    }

    return this.extractApplicationTarget(data.targetUrl);
  }
}
