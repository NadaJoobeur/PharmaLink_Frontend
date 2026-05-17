import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';

import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-ordonnance-preview-card',
  standalone: true,
  templateUrl: './ordonnance-preview-card.component.html',
  styleUrl: './ordonnance-preview-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdonnancePreviewCardComponent {
  readonly ordonnanceUrl = input<string | null>(null);
  readonly previewOpen = signal(false);
  readonly resolvedOrdonnanceUrl = computed(() =>
    this.resolveOrdonnanceUrl(this.ordonnanceUrl())
  );

  openPreview(): void {
    if (!this.resolvedOrdonnanceUrl()) {
      return;
    }

    this.previewOpen.set(true);
  }

  closePreview(): void {
    this.previewOpen.set(false);
  }

  private resolveOrdonnanceUrl(ordonnanceUrl: string | null): string | null {
    if (!ordonnanceUrl?.trim()) {
      return null;
    }

    const rawValue = ordonnanceUrl.trim();

    if (/^https?:\/\//i.test(rawValue)) {
      return rawValue;
    }

    if (rawValue.startsWith('/uploads/')) {
      return `${environment.apiBaseUrl}${rawValue}`;
    }

    const normalized = rawValue.replace(/\\/g, '/').replace(/^\/+/, '');

    if (normalized.startsWith('uploads/')) {
      return `${environment.apiBaseUrl}/${normalized}`;
    }

    if (normalized.startsWith('storage/')) {
      const withoutStorage = normalized.slice('storage/'.length);
      return `${environment.apiBaseUrl}/uploads/${withoutStorage}`;
    }

    if (normalized.startsWith('ordonnances/')) {
      return `${environment.apiBaseUrl}/uploads/${normalized}`;
    }

    return `${environment.apiBaseUrl}/${normalized}`;
  }
}
