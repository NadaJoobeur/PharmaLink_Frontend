import { Injectable } from '@angular/core';

// Registers the browser push service worker when supported.
@Injectable({ providedIn: 'root' })
export class PushServiceWorkerService {
  private registrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;

  // Registers the push service worker once for the whole app.
  register(): Promise<ServiceWorkerRegistration | null> {
    if (!this.registrationPromise) {
      this.registrationPromise = this.registerInternal().then((registration) => {
        if (!registration) {
          this.registrationPromise = null;
        }

        return registration;
      });
    }

    return this.registrationPromise;
  }

  // Repart d un enregistrement propre quand le navigateur signale un push corrompu.
  async resetPushRegistration(): Promise<ServiceWorkerRegistration | null> {
    this.registrationPromise = null;

    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return null;
    }

    try {
      const registrations = await navigator.serviceWorker.getRegistrations();

      for (const registration of registrations) {
        if (!this.isPushRegistration(registration)) {
          continue;
        }

        const subscription = await registration.pushManager.getSubscription();
        await subscription?.unsubscribe();
        await registration.unregister();
      }
    } catch (error) {
      console.error('Service worker push reset failed.', error);
    }

    return this.register();
  }

  // Performs the actual browser registration with safe guards.
  private async registerInternal(): Promise<ServiceWorkerRegistration | null> {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return null;
    }

    if (!('serviceWorker' in navigator)) {
      return null;
    }

    if (!this.isSecureContextAllowed()) {
      return null;
    }

    try {
      const registration = await navigator.serviceWorker.register('/push-sw.js');
      return await this.waitForReadyRegistration(registration);
    } catch (error) {
      console.error('Service worker push registration failed.', error);
      return null;
    }
  }

  // Attend un worker actif avant de lancer une souscription push.
  private async waitForReadyRegistration(
    fallbackRegistration: ServiceWorkerRegistration
  ): Promise<ServiceWorkerRegistration | null> {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return fallbackRegistration;
    }

    try {
      const readyRegistration = await navigator.serviceWorker.ready;
      return readyRegistration ?? fallbackRegistration;
    } catch (error) {
      console.error('Service worker push readiness failed.', error);
      return fallbackRegistration;
    }
  }

  // Detecte l enregistrement dedie aux notifications push de l application.
  private isPushRegistration(registration: ServiceWorkerRegistration): boolean {
    const scriptUrl = registration.active?.scriptURL
      ?? registration.waiting?.scriptURL
      ?? registration.installing?.scriptURL
      ?? '';

    return scriptUrl.endsWith('/push-sw.js');
  }

  // Allows registration only in secure contexts or localhost.
  private isSecureContextAllowed(): boolean {
    if (window.isSecureContext) {
      return true;
    }

    return window.location.hostname === 'localhost'
      || window.location.hostname === '127.0.0.1';
  }
}
