import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, from, map, of, startWith, switchMap } from 'rxjs';

import { DemandeApprovisionnement } from '../../../../core/patient/models/demande-approvisionnement.model';
import { PatientNotification } from '../../../../core/patient/models/notification.model';
import { PatientApprovisionnementService } from '../../../../core/patient/services/patient-approvisionnement.service';
import { PatientOrdonnanceViewerModalComponent } from '../patient-ordonnance-viewer-modal/patient-ordonnance-viewer-modal.component';

interface DemandeState {
  readonly loading: boolean;
  readonly data: DemandeApprovisionnement | null;
}

interface OrdonnanceState {
  readonly loading: boolean;
  readonly previewUrl: string | null;
}

@Component({
  selector: 'app-patient-approvisionnement-notification-modal',
  standalone: true,
  imports: [PatientOrdonnanceViewerModalComponent],
  templateUrl: './patient-approvisionnement-notification-modal.component.html',
  styleUrl: './patient-approvisionnement-notification-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientApprovisionnementNotificationModalComponent {
  private readonly service = inject(PatientApprovisionnementService);

  readonly visible = input.required<boolean>();
  readonly notification = input<PatientNotification | null>(null);

  readonly closed = output<void>();
  readonly deleted = output<string>();
  readonly viewerVisible = signal(false);

  private readonly approvisionnementId = computed(
    () => this.notification()?.approvisionnementId ?? null
  );

  readonly demandeState = toSignal(
    toObservable(this.approvisionnementId).pipe(
      switchMap((id) =>
        id
          ? this.service.getMesDemandes().pipe(
              map((items) => items.find((item) => String(item.id) === id) ?? null),
              map((data) => ({ loading: false, data }) as DemandeState),
              startWith({ loading: true, data: null } as DemandeState),
              catchError(() => of({ loading: false, data: null } as DemandeState))
            )
          : of({ loading: false, data: null } as DemandeState)
      )
    ),
    { initialValue: { loading: false, data: null } as DemandeState }
  );

  readonly demande = computed(() => this.demandeState().data);

  private readonly ordonnanceId = computed(
    () => this.demande()?.ordonnanceId ?? null
  );

  readonly ordonnanceState = toSignal(
    toObservable(this.ordonnanceId).pipe(
      switchMap((ordonnanceId) =>
        ordonnanceId
          ? this.service.getOrdonnanceBlob(ordonnanceId).pipe(
              switchMap((blob) =>
                blob
                  ? from(this.blobToDataUrl(blob)).pipe(
                      map((previewUrl) => ({ loading: false, previewUrl }) as OrdonnanceState)
                    )
                  : of({ loading: false, previewUrl: null } as OrdonnanceState)
              ),
              startWith({ loading: true, previewUrl: null } as OrdonnanceState),
              catchError(() => of({ loading: false, previewUrl: null } as OrdonnanceState))
            )
          : of({ loading: false, previewUrl: null } as OrdonnanceState)
      )
    ),
    { initialValue: { loading: false, previewUrl: null } as OrdonnanceState }
  );

  close(): void {
    this.closed.emit();
  }

  openOrdonnanceViewer(): void {
    if (!this.ordonnanceState().previewUrl) {
      return;
    }

    this.viewerVisible.set(true);
  }

  closeOrdonnanceViewer(): void {
    this.viewerVisible.set(false);
  }

  statutLabel(statut: DemandeApprovisionnement['statut']): string {
    const labels: Record<DemandeApprovisionnement['statut'], string> = {
      en_attente: 'En attente',
      acceptee: 'Acceptée',
      disponible: 'Disponible',
      refusee: 'Refusée',
      annulee: 'Annulée'
    };

    return labels[statut] ?? statut;
  }

  statutClass(statut: DemandeApprovisionnement['statut']): string {
    const classes: Record<DemandeApprovisionnement['statut'], string> = {
      en_attente: 'patient-appro-notif__status--attente',
      acceptee: 'patient-appro-notif__status--acceptee',
      disponible: 'patient-appro-notif__status--disponible',
      refusee: 'patient-appro-notif__status--refusee',
      annulee: 'patient-appro-notif__status--annulee'
    };

    return classes[statut] ?? '';
  }

  produitDetails(demande: DemandeApprovisionnement): string {
    const dosage = [demande.dose, demande.unite]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' ');

    return [demande.formePharmaceutique, dosage]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' - ');
  }

  formatDate(value: string | null | undefined): string {
    if (!value) {
      return '';
    }

    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value));
  }

  hasOrdonnance(): boolean {
    return this.ordonnanceId() !== null;
  }

  ordonnanceErrorMessage(): string | null {
    if (!this.hasOrdonnance() || this.ordonnanceState().loading || this.ordonnanceState().previewUrl) {
      return null;
    }

    return "Impossible d'afficher l'ordonnance.";
  }

  private blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(reader.error ?? new Error("Impossible de lire l'ordonnance."));
      reader.readAsDataURL(blob);
    });
  }
}
