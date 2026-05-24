import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Info,
  LucideAngularModule,
  MapPin,
  Minus,
  Pill,
  Plus,
  Upload,
  XCircle
} from 'lucide-angular';
import { firstValueFrom, map } from 'rxjs';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { ReservationMedication } from '../../../../../core/patient/models/reservation.model';

const MAX_ORDONNANCE_FILE_SIZE_BYTES = 5 * 1024 * 1024;

@Component({
  selector: 'app-patient-reserve-page',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './patient-reserve-page.component.html',
  styleUrl: './patient-reserve-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientReservePageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly facade = inject(PatientAppFacade);

  readonly pharmacyId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('pharmacyId') ?? '')),
    { initialValue: '' }
  );

  readonly showConfirm = signal(false);
  readonly isSubmitting = signal(false);
  readonly isSuccess = signal(false);
  readonly isUploadingOrdonnance = signal(false);
  readonly ordonnanceUploadError = signal<string | null>(null);
  readonly uploadedOrdonnanceName = signal<string | null>(null);
  readonly submittedOrdonnanceSource = signal<'scanned' | 'uploaded' | null>(null);
  readonly selectedMeds = signal<ReadonlyArray<ReservationMedication>>([]);
  readonly passedMedicationIds = signal<ReadonlyArray<string>>(this.readMedicationIdsFromState());

  readonly pharmacy = computed(() => this.facade.getPharmacyById(this.pharmacyId()));
  readonly hasScannedOrdonnance = computed(() => this.facade.hasScannedOrdonnance());
  readonly hasUploadedOrdonnance = computed(() => this.facade.hasUploadedOrdonnance());
  readonly canUploadOrdonnance = computed(() => !this.hasScannedOrdonnance());
  readonly deadlineIso = computed(() => {
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 1);
    deadline.setHours(18, 0, 0, 0);
    return deadline.toISOString();
  });

  readonly availablePassedMedicationIds = computed(() => {
    const pharmacy = this.pharmacy();
    if (!pharmacy) {
      return [];
    }

    const medicationIds = this.passedMedicationIds().length
      ? this.passedMedicationIds()
      : this.facade.selectedMedications();

    return medicationIds.filter((medicationId) =>
      pharmacy.medications.some((stock) => stock.medicationId === medicationId && stock.available)
    );
  });

  readonly availableMeds = computed(() => {
    const pharmacy = this.pharmacy();
    if (!pharmacy) {
      return [];
    }

    return pharmacy.medications
      .filter(
        (stock) =>
          stock.available && !this.selectedMeds().some((selected) => selected.medicationId === stock.medicationId)
      )
      .map((stock) => this.facade.getMedicationById(stock.medicationId))
      .filter((medication): medication is NonNullable<typeof medication> => Boolean(medication));
  });

  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly mapPinIcon = MapPin;
  protected readonly clockIcon = Clock;
  protected readonly fileTextIcon = FileText;
  protected readonly pillIcon = Pill;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly xCircleIcon = XCircle;
  protected readonly minusIcon = Minus;
  protected readonly plusIcon = Plus;
  protected readonly infoIcon = Info;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly uploadIcon = Upload;

  constructor() {
    effect(
      () => {
        if (this.selectedMeds().length > 0) {
          return;
        }

        const initial = this.availablePassedMedicationIds().map((medicationId) => ({
          medicationId,
          quantity: this.facade.getSelectedMedicationQuantity(medicationId)
        }));

        if (initial.length === 0) {
          return;
        }

        this.selectedMeds.set(initial);
      },
      { allowSignalWrites: true }
    );
  }

  goBack(): void {
    history.back();
  }

  goTo(path: string): void {
    void this.router.navigateByUrl(path);
  }

  stockInfo(medicationId: string): { available: boolean } {
    const pharmacy = this.pharmacy();
    if (!pharmacy) {
      return { available: false };
    }

    const stock = pharmacy.medications.find((medication) => medication.medicationId === medicationId);
    return { available: Boolean(stock?.available) };
  }

  updateQuantity(medicationId: string, delta: number): void {
    this.selectedMeds.update((current) =>
      current
        .map((medication) =>
          medication.medicationId === medicationId
            ? { ...medication, quantity: Math.max(0, medication.quantity + delta) }
            : medication
        )
        .filter((medication) => medication.quantity > 0)
    );
  }

  addMedication(medicationId: string): void {
    if (this.selectedMeds().some((medication) => medication.medicationId === medicationId)) {
      return;
    }

    this.selectedMeds.update((current) => [...current, { medicationId, quantity: 1 }]);
  }

  openOrdonnancePicker(input: HTMLInputElement): void {
    if (this.isUploadingOrdonnance() || this.isSubmitting()) {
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
      this.ordonnanceUploadError.set('Veuillez selectionner une image valide.');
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

      if (!uploadResult?.ordonnanceImageUrl) {
        this.ordonnanceUploadError.set("Impossible de joindre l'ordonnance pour le moment.");
        return;
      }

      this.facade.setUploadedOrdonnance(uploadResult);
      this.uploadedOrdonnanceName.set(file.name);
    } catch {
      this.ordonnanceUploadError.set("Impossible de joindre l'ordonnance pour le moment.");
    } finally {
      this.isUploadingOrdonnance.set(false);
    }
  }

  removeUploadedOrdonnance(): void {
    this.facade.clearOrdonnanceAttachment();
    this.uploadedOrdonnanceName.set(null);
    this.ordonnanceUploadError.set(null);
  }

  async submit(): Promise<void> {
    const pharmacy = this.pharmacy();
    if (!pharmacy || this.selectedMeds().length === 0 || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    const ordonnanceSource = this.facade.ordonnanceAttachmentSource();
    const createdReservation = await firstValueFrom(
      this.facade.createReservation(pharmacy.id, this.selectedMeds())
    );

    this.isSubmitting.set(false);

    if (!createdReservation) {
      return;
    }

    this.submittedOrdonnanceSource.set(ordonnanceSource);
    this.isSuccess.set(true);
  }

  formatDeadlineWithHour(deadline: string): string {
    return new Date(deadline).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDeadlineDay(deadline: string): string {
    return new Date(deadline).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  }

  private readMedicationIdsFromState(): ReadonlyArray<string> {
    const state = history.state as { medicationIds?: unknown };
    if (!Array.isArray(state.medicationIds)) {
      return [];
    }

    return state.medicationIds.filter((value): value is string => typeof value === 'string');
  }
}