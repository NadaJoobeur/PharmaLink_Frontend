import { Injectable, computed, signal } from '@angular/core';

// Tracks whether the application document is visible or hidden.
@Injectable({ providedIn: 'root' })
export class AppVisibilityService {
  private readonly visibilityState = signal<DocumentVisibilityState>(this.readVisibilityState());

  readonly state = this.visibilityState.asReadonly();
  readonly isVisible = computed(() => this.visibilityState() === 'visible');
  readonly isHidden = computed(() => this.visibilityState() !== 'visible');

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange, { passive: true });
    }
  }

  // Returns true when the app is currently in the foreground.
  isAppVisible(): boolean {
    return this.isVisible();
  }

  // Returns true when the app is currently hidden or backgrounded.
  isAppHidden(): boolean {
    return this.isHidden();
  }

  // Returns the raw browser visibility state.
  getVisibilityState(): DocumentVisibilityState {
    return this.visibilityState();
  }

  // Refreshes the local state from the browser document.
  private handleVisibilityChange = (): void => {
    this.visibilityState.set(this.readVisibilityState());
  };

  // Safely reads the browser visibility state.
  private readVisibilityState(): DocumentVisibilityState {
    if (typeof document === 'undefined' || !document.visibilityState) {
      return 'visible';
    }

    return document.visibilityState;
  }
}
