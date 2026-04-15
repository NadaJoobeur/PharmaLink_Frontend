import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { StockFormValue } from '../../../../../core/pharmacy/stock/models/stock-form.model';
import {
  STOCK_FORME_OPTIONS,
  StockAlertItem,
  StockLevel
} from '../../../../../core/pharmacy/stock/models/stock.model';
import { StockStatusBadgeComponent } from '../stock-status-badge/stock-status-badge.component';

// Modal de formulaire pour ajouter ou modifier un medicament du stock.
@Component({
  selector: 'app-stock-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, StockStatusBadgeComponent],
  templateUrl: './stock-form-modal.component.html',
  styleUrl: './stock-form-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockFormModalComponent {
  private readonly fb = inject(FormBuilder);

  readonly visible = input<boolean>(false);
  readonly medication = input<StockAlertItem | null>(null);
  readonly isNew = input<boolean>(true);

  readonly saved = output<StockFormValue>();
  readonly cancelled = output<void>();

  readonly formeOptions = STOCK_FORME_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    dci: ['', [Validators.required]],
    dosage: ['', [Validators.required]],
    forme: ['', [Validators.required]],
    laboratoire: ['', [Validators.required]],
    quantity: [0, [Validators.required, Validators.min(0)]],
    threshold: [0, [Validators.required, Validators.min(0)]],
    price: [0, [Validators.required, Validators.min(0)]],
  });

  // Convertit les valeurs du formulaire en signaux reactifs pour le preview du stock.
  private readonly quantityValue = toSignal(this.form.controls.quantity.valueChanges, { initialValue: 0 });
  private readonly thresholdValue = toSignal(this.form.controls.threshold.valueChanges, { initialValue: 0 });

  // Calcule le niveau de stock affiche dans le preview du formulaire.
  readonly previewStockLevel = computed<StockLevel>(() => {
    const quantity = Number(this.quantityValue() ?? 0);
    const threshold = Number(this.thresholdValue() ?? 0);

    if (quantity === 0) {
      return 'rupture';
    }

    if (quantity < threshold) {
      return 'faible';
    }

    return 'disponible';
  });

  readonly modalTitle = computed(() => this.isNew() ? 'Ajouter un medicament' : 'Modifier le stock');
  readonly submitLabel = computed(() => this.isNew() ? 'Ajouter' : 'Enregistrer');

  // Synchronise le formulaire avec le medicament courant et l etat du modal.
  constructor() {
    effect(() => {
      const visible = this.visible();
      const med = this.medication();
      const isNew = this.isNew();

      if (!visible) {
        return;
      }

      if (isNew || !med) {
        this.setMedicationFieldsDisabled(false);
        this.form.reset({
          name: '',
          dci: '',
          dosage: '',
          forme: '',
          laboratoire: '',
          quantity: 0,
          threshold: 0,
          price: 0,
        });
        return;
      }

      this.setMedicationFieldsDisabled(false);
      this.form.reset({
        name: med.name,
        dci: med.dci,
        dosage: med.dosage,
        forme: med.forme,
        laboratoire: med.laboratoire,
        quantity: med.quantity,
        threshold: med.threshold,
        price: Number(med.price),
      });
      this.setMedicationFieldsDisabled(true);
    });
  }

  // Valide puis emet les donnees du formulaire.
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saved.emit({
      name: this.form.controls.name.getRawValue().trim(),
      dci: this.form.controls.dci.getRawValue().trim(),
      dosage: this.form.controls.dosage.getRawValue().trim(),
      forme: this.form.controls.forme.getRawValue().trim(),
      laboratoire: this.form.controls.laboratoire.getRawValue().trim(),
      quantity: Number(this.form.controls.quantity.getRawValue()),
      threshold: Number(this.form.controls.threshold.getRawValue()),
      price: Number(this.form.controls.price.getRawValue()),
    });
  }

  // Ferme le modal sans enregistrer.
  onCancel(): void {
    this.cancelled.emit();
  }

  // Ferme le modal lors d un clic sur l overlay.
  onOverlayClick(): void {
    this.onCancel();
  }

  // Retourne l etat d invalidite d un controle du formulaire.
  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  // Active ou desactive les champs globaux du medicament selon le mode du formulaire.
  private setMedicationFieldsDisabled(disabled: boolean): void {
    const controls = [
      this.form.controls.name,
      this.form.controls.dci,
      this.form.controls.dosage,
      this.form.controls.forme,
      this.form.controls.laboratoire,
    ];

    controls.forEach((control) => {
      if (disabled) {
        control.disable({ emitEvent: false });
      } else {
        control.enable({ emitEvent: false });
      }
    });
  }
}
