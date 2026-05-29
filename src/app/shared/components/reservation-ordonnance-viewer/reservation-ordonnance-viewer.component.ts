import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FileText, LucideAngularModule } from 'lucide-angular';
import { catchError, distinctUntilChanged, of, switchMap, tap } from 'rxjs';

import { ReservationOrdonnanceService } from '../../../../core/shared/services/reservation-ordonnance.service';

@Component({
  selector: 'app-reservation-ordonnance-viewer',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './reservation-ordonnance-viewer.component.html',
  styleUrl: './reservation-ordonnance-viewer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationOrdonnanceViewerComponent {
  private readonly ordonnanceService = inject(ReservationOrdonnanceService);
  private readonly destroyRef = inject(DestroyRef);

  readonly reservationId = input<string | null>(null);
  readonly sectionTitle = input('Ordonnance');
  readonly helperText = input<string | null>('Ordonnance disponible sur consultation.');

  readonly isLoading = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly previewOpen = signal(false);
  readonly ordonnanceObjectUrl = signal<string | null>(null);
  readonly hasOrdonnance = computed(() => Boolean(this.ordonnanceObjectUrl()));

  protected readonly fileTextIcon = FileText;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.releaseObjectUrl();
    });

    toObservable(this.reservationId)
      .pipe(
        distinctUntilChanged(),
        tap(() => {
          this.previewOpen.set(false);
          this.loadError.set(null);
          this.releaseObjectUrl();
        }),
        switchMap((reservationId) => {
          if (!reservationId?.trim()) {
            return of(null);
          }

          this.isLoading.set(true);

          return this.ordonnanceService.getOrdonnanceBlob(reservationId.trim()).pipe(
            tap((blob) => {
              this.releaseObjectUrl();
              this.ordonnanceObjectUrl.set(URL.createObjectURL(blob));
              this.isLoading.set(false);
            }),
            catchError((error: Error) => {
              this.loadError.set(error.message);
              this.isLoading.set(false);
              return of(null);
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  openPreview(): void {
    if (!this.hasOrdonnance()) {
      return;
    }

    this.previewOpen.set(true);
  }

  closePreview(): void {
    this.previewOpen.set(false);
  }

  private releaseObjectUrl(): void {
    const currentUrl = this.ordonnanceObjectUrl();

    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }

    this.ordonnanceObjectUrl.set(null);
  }
}
