import { Injectable, signal, computed } from '@angular/core';

export interface PageTitle {
  title: string;
  subtitle?: string;
}

@Injectable({ providedIn: 'root' })
export class PageTitleService {

  private readonly _title    = signal<string>('');
  private readonly _subtitle = signal<string>('');

  // Signals publics en lecture seule
  readonly title    = computed(() => this._title());
  readonly subtitle = computed(() => this._subtitle());

  setTitle(title: string, subtitle = ''): void {
    this._title.set(title);
    this._subtitle.set(subtitle);
  }

  clearTitle(): void {
    this._title.set('');
    this._subtitle.set('');
  }
}