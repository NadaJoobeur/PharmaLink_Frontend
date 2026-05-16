import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, X } from 'lucide-angular';

import {
  ADMIN_MEDICATION_DOSAGE_UNIT_OPTIONS,
  ADMIN_MEDICATION_FORME_OPTIONS,
  AdminMedication,
  AdminMedicationPayload,
  AdminMedicationPharmacyOption
} from '../../../../../core/admin/models/medication-management.model';

@Component({
  selector: 'app-medication-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  templateUrl: './medication-form-modal.component.html',
  styleUrl: './medication-form-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MedicationFormModalComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);

  readonly closeIcon = X;

  readonly visible = input<boolean>(false);
  readonly mode = input<'create' | 'edit'>('create');
  readonly medication = input<AdminMedication | null>(null);
  readonly pharmacyOptions = input<ReadonlyArray<AdminMedicationPharmacyOption>>([]);

  readonly cancel = output<void>();
  readonly save = output<AdminMedicationPayload>();

  readonly formeOptions = ADMIN_MEDICATION_FORME_OPTIONS;
  readonly dosageUnitOptions = ADMIN_MEDICATION_DOSAGE_UNIT_OPTIONS;

  readonly form = this.formBuilder.group({
    pharmacyId: this.formBuilder.control('', [Validators.required]),
    name: this.formBuilder.control('', [Validators.required, Validators.minLength(2)]),
    dci: this.formBuilder.control('', [Validators.required, Validators.minLength(2)]),
    dosage: this.formBuilder.control('', [Validators.required]),
    dosageUnit: this.formBuilder.control<string>(this.dosageUnitOptions[0] ?? 'mg', [Validators.required]),
    forme: this.formBuilder.control(this.formeOptions[0] ?? '', [Validators.required]),
    laboratoire: this.formBuilder.control('', [Validators.required]),
    quantity: this.formBuilder.control(0, [Validators.required, Validators.min(0)]),
    threshold: this.formBuilder.control(0, [Validators.required, Validators.min(0)]),
    price: this.formBuilder.control(0, [Validators.required, Validators.min(0)])
  });

  readonly title = computed(() =>
    this.mode() === 'create' ? 'Ajouter un medicament' : 'Modifier un medicament'
  );

  readonly submitLabel = computed(() => (this.mode() === 'create' ? 'Ajouter' : 'Enregistrer'));

  readonly isEditMode = computed(() => this.mode() === 'edit');

  constructor() {
    effect(() => {
      const visible = this.visible();
      const mode = this.mode();
      const medication = this.medication();

      if (!visible) {
        return;
      }

      if (mode === 'edit' && medication) {
        this.form.reset({
          pharmacyId: medication.pharmacyId,
          name: medication.name,
          dci: medication.dci,
          dosage: medication.dosageAmount,
          dosageUnit: medication.dosageUnit,
          forme: medication.forme,
          laboratoire: medication.laboratoire,
          quantity: medication.quantity,
          threshold: medication.threshold,
          price: medication.price
        });
        this.form.controls.pharmacyId.disable({ emitEvent: false });
        return;
      }

      this.form.controls.pharmacyId.enable({ emitEvent: false });
      this.form.reset({
        pharmacyId: this.pharmacyOptions()[0]?.id ?? '',
        name: '',
        dci: '',
        dosage: '',
        dosageUnit: this.dosageUnitOptions[0] ?? 'mg',
        forme: this.formeOptions[0] ?? '',
        laboratoire: '',
        quantity: 0,
        threshold: 0,
        price: 0
      });
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.save.emit({
      pharmacyId: this.form.controls.pharmacyId.getRawValue(),
      name: this.form.controls.name.getRawValue().trim(),
      dci: this.form.controls.dci.getRawValue().trim(),
      dosage: this.form.controls.dosage.getRawValue().trim(),
      dosageUnit: this.form.controls.dosageUnit.getRawValue().trim(),
      forme: this.form.controls.forme.getRawValue().trim(),
      laboratoire: this.form.controls.laboratoire.getRawValue().trim(),
      quantity: Number(this.form.controls.quantity.getRawValue()),
      threshold: Number(this.form.controls.threshold.getRawValue()),
      price: Number(this.form.controls.price.getRawValue())
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }
}
