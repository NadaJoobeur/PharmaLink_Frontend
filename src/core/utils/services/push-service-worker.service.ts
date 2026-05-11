import { Injectable } from '@angular/core';

// Registers the browser push service worker when supported.
@Injectable({ providedIn: 'root' })
export class PushServiceWorkerService {
  private registrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;

  // Registers the push service worker once for the whole app.
  register(): Promise<ServiceWorkerRegistration | null> {
    if (!this.registrationPromise) {
      this.registrationPromise = this.registerInternal();
    }

    return this.registrationPromise;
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
      return await navigator.serviceWorker.register('/push-sw.js');
    } catch (error) {
      console.error('Service worker push registration failed.', error);
      return null;
    }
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
