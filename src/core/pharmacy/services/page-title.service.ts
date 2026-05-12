import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PageTitleService {
  private readonly _title    = signal('Tableau de bord');
  private readonly _subtitle = signal('');

  readonly title    = this._title.asReadonly();
  readonly subtitle = this._subtitle.asReadonly();

  set(title: string, subtitle = ''): void {
    this._title.set(title);
    this._subtitle.set(subtitle);
  }
}