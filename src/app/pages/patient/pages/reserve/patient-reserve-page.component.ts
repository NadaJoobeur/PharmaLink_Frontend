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
  AlertTriangle,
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
  XCircle
} from 'lucide-angular';
import { map } from 'rxjs';
import { firstValueFrom, timer } from 'rxjs';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { ReservationMedication } from '../../../../../core/patient/models/reservation.model';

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
  readonly selectedMeds = signal<ReadonlyArray<ReservationMedication>>([]);
  readonly passedMedicationIds = signal<ReadonlyArray<string>>(this.readMedicationIdsFromState());

  readonly pharmacy = computed(() => this.facade.getPharmacyById(this.pharmacyId()));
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
  protected readonly warningIcon = AlertTriangle;
  protected readonly chevronRightIcon = ChevronRight;

  constructor() {
    effect(
      () => {
        if (this.selectedMeds().length > 0) {
          return;
        }

        const initial = this.availablePassedMedicationIds().map((medicationId) => ({
          medicationId,
          quantity: 1
        }));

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

  async submit(): Promise<void> {
    const pharmacy = this.pharmacy();
    if (!pharmacy || this.selectedMeds().length === 0 || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    await firstValueFrom(timer(1500));

    this.facade.addReservation({
      id: `res-${Date.now()}`,
      pharmacyId: pharmacy.id,
      medications: this.selectedMeds(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      deadline: this.deadlineIso(),
      statusHistory: [{ status: 'pending', date: new Date().toISOString() }],
      hasOrdonnance: this.facade.hasScannedOrdonnance()
    });

    this.isSubmitting.set(false);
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
