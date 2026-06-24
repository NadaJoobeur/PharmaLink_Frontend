import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CheckCircle2, FileText, LucideAngularModule, MapPin, PackageSearch, Upload, X, XCircle } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';

import { DemandeContext } from '../../../../core/patient/models/demande-context.model';
import { DemandeApprovisionnement } from '../../../../core/patient/models/demande-approvisionnement.model';
import { Pharmacy } from '../../../../core/patient/models/pharmacy.model';
import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { PatientApprovisionnementService } from '../../../../core/patient/services/patient-approvisionnement.service';

const MAX_ORDONNANCE_FILE_SIZE_BYTES = 5 * 1024 * 1024;

@Component({
  selector: 'app-demande-message-modal',
  standalone: true,
  imports: [LucideAngularModule, FormsModule],
  templateUrl: './demande-message-modal.component.html',
  styleUrl: './demande-message-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DemandeMessageModalComponent {
  private readonly service = inject(PatientApprovisionnementService);
  private readonly facade = inject(PatientAppFacade);

  readonly pharmacy = input.required<Pharmacy>();
  readonly context = input.required<DemandeContext>();
  readonly closed = output<void>();
  readonly submitted = output<DemandeApprovisionnement>();

  readonly message = signal('');
  readonly enEnvoi = signal(false);
  readonly isUploadingOrdonnance = signal(false);
  readonly erreurMessage = signal<string | null>(null);
  readonly ordonnanceUploadError = signal<string | null>(null);
  readonly uploadedOrdonnanceName = signal<string | null>(null);
  readonly uploadedOrdonnanceId = signal<string | null>(null);
  readonly uploadedOrdonnanceUrl = signal<string | null>(null);
  readonly etape = signal<'message' | 'succes'>('message');
  readonly hasUploadedOrdonnance = computed(() => Boolean(this.uploadedOrdonnanceId() && this.uploadedOrdonnanceUrl()));

  readonly titre = computed(() =>
    this.etape() === 'succes' ? 'Demande envoyée' : 'Votre message'
  );

  protected readonly closeIcon = X;
  protected readonly packageSearchIcon = PackageSearch;
  protected readonly mapPinIcon = MapPin;
  protected readonly checkIcon = CheckCircle2;
  protected readonly uploadIcon = Upload;
  protected readonly fileTextIcon = FileText;
  protected readonly xCircleIcon = XCircle;

  openOrdonnancePicker(input: HTMLInputElement): void {
    if (this.isUploadingOrdonnance() || this.enEnvoi()) {
      return;
    }

    input.click();
  }

  async onOrdonnanceSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0);
    input.value = '';

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.ordonnanceUploadError.set('Veuillez sélectionner une image valide.');
      return;
    }

    if (file.size > MAX_ORDONNANCE_FILE_SIZE_BYTES) {
      this.ordonnanceUploadError.set("L'image doit faire moins de 5 Mo.");
      return;
    }

    this.isUploadingOrdonnance.set(true);
    this.ordonnanceUploadError.set(null);

    try {
      const uploadResult = await firstValueFrom(this.facade.uploadOrdonnanceImage(file));

      if (!uploadResult?.ordonnanceImageUrl || !uploadResult.ordonnanceId) {
        this.ordonnanceUploadError.set("Impossible de joindre l'ordonnance pour le moment.");
        return;
      }

      this.uploadedOrdonnanceId.set(uploadResult.ordonnanceId);
      this.uploadedOrdonnanceUrl.set(uploadResult.ordonnanceImageUrl);
      this.uploadedOrdonnanceName.set(file.name);
    } catch {
      this.ordonnanceUploadError.set("Impossible de joindre l'ordonnance pour le moment.");
    } finally {
      this.isUploadingOrdonnance.set(false);
    }
  }

  removeUploadedOrdonnance(): void {
    this.uploadedOrdonnanceId.set(null);
    this.uploadedOrdonnanceUrl.set(null);
    this.uploadedOrdonnanceName.set(null);
    this.ordonnanceUploadError.set(null);
  }

  envoyerDemande(): void {
    if (this.enEnvoi()) {
      return;
    }

    const ctx = this.context();
    const pharmacie = this.pharmacy();

    this.enEnvoi.set(true);
    this.erreurMessage.set(null);

    const payload = {
      pharmacieId: Number(pharmacie.id),
      ...(ctx.medicamentId != null ? { medicamentId: ctx.medicamentId } : {}),
      ...(ctx.nomMedicamentLibre ? { nomMedicamentLibre: ctx.nomMedicamentLibre } : {}),
      ...(ctx.formePharmaceutique ? { formePharmaceutique: ctx.formePharmaceutique } : {}),
      ...(ctx.dose ? { dose: ctx.dose } : {}),
      ...(ctx.unite ? { unite: ctx.unite } : {}),
      ...(this.uploadedOrdonnanceId() ? { ordonnanceId: this.uploadedOrdonnanceId() } : {}),
      ...(this.message().trim() ? { message: this.message().trim() } : {})
    };

    this.service.creerDemande(payload).subscribe((resultat) => {
      this.enEnvoi.set(false);

      if (resultat) {
        this.etape.set('succes');
        this.submitted.emit(resultat);
        return;
      }

      this.erreurMessage.set(
        "Impossible d'envoyer la demande. Vérifiez que vous n'avez pas déjà une demande active pour cette pharmacie."
      );
    });
  }

  fermer(): void {
    this.closed.emit();
  }
}
