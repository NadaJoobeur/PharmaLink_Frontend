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
  readonly reservationId = input<string | null>(null);
  readonly ordonnanceUrl = input<string | null>(null);
  readonly previewOpen = signal(false);
  readonly resolvedOrdonnanceUrl = computed(() =>
    this.resolveOrdonnanceUrl(this.ordonnanceUrl(), this.reservationId())
  );
  readonly imageLoadFailed = signal(false);

  openPreview(): void {
    if (!this.resolvedOrdonnanceUrl()) {
      return;
    }

    this.previewOpen.set(true);
  }

  closePreview(): void {
    this.previewOpen.set(false);
  }

  markImageAsLoaded(): void {
    this.imageLoadFailed.set(false);
  }

  markImageAsFailed(): void {
    this.imageLoadFailed.set(true);
    this.previewOpen.set(false);
  }

  private resolveOrdonnanceUrl(
    ordonnanceUrl: string | null,
    reservationId: string | null
  ): string | null {
    if (reservationId?.trim()) {
      return `${environment.apiBaseUrl}/api/reservations/${reservationId.trim()}/ordonnance`;
    }

    if (!ordonnanceUrl?.trim()) {
      return null;
    }

    const rawValue = ordonnanceUrl.trim();

    if (/^https?:\/\//i.test(rawValue)) {
      return rawValue;
    }

    return `${environment.apiBaseUrl}/${rawValue.replace(/^\/+/, '')}`;
  }
}