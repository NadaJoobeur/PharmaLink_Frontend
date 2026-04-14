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

import { MedFormValue } from '../../../../../models/med-form.model';
import { StockAlertItem, StockLevel } from '../../../../../models/stock-alerts.model';
import { StockStatusBadgeComponent } from '../stock-status-badge/stock-status-badge.component';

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

  readonly visible    = input<boolean>(false);
  readonly medication = input<StockAlertItem | null>(null);
  readonly isNew      = input<boolean>(true);

  readonly saved     = output<MedFormValue>();
  readonly cancelled = output<void>();

  readonly form = this.fb.nonNullable.group({
    name:        ['', [Validators.required]],
    dci:         ['', [Validators.required]],
    dosage:      ['', [Validators.required]],
    forme:       ['', [Validators.required]],
    laboratoire: ['', [Validators.required]],
    quantity:    [0,  [Validators.required, Validators.min(0)]],
    threshold:   [0,  [Validators.required, Validators.min(0)]],
    price:       [0,  [Validators.required, Validators.min(0)]],
  });

  // ── Conversion FormControl → Signal pour que computed() réagisse ──────────
  private readonly quantityValue  = toSignal(this.form.controls.quantity.valueChanges,  { initialValue: 0 });
  private readonly thresholdValue = toSignal(this.form.controls.threshold.valueChanges, { initialValue: 0 });

  // ── Computed réactif — se recalcule à chaque frappe ───────────────────────
  readonly previewStockLevel = computed<StockLevel>(() => {
    const quantity  = Number(this.quantityValue()  ?? 0);
    const threshold = Number(this.thresholdValue() ?? 0);

    if (quantity === 0)          return 'rupture';
    if (quantity < threshold)    return 'faible';
    return 'disponible';
  });

  readonly modalTitle  = computed(() => this.isNew() ? 'Ajouter un médicament' : 'Modifier le médicament');
  readonly submitLabel = computed(() => this.isNew() ? 'Ajouter' : 'Enregistrer');

  constructor() {
    effect(() => {
      const visible = this.visible();
      const med     = this.medication();
      const isNew   = this.isNew();

      if (!visible) return;

      if (isNew || !med) {
        this.form.reset({
          name: '', dci: '', dosage: '', forme: '',
          laboratoire: '', quantity: 0, threshold: 0, price: 0,
        });
        return;
      }

      this.form.reset({
        name:        med.name,
        dci:         med.dci,
        dosage:      med.dosage,
        forme:       med.forme,
        laboratoire: med.laboratoire,
        quantity:    med.quantity,
        threshold:   med.threshold,
        price:       Number(med.price),
      });
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.emit({
      name:        this.form.controls.name.getRawValue().trim(),
      dci:         this.form.controls.dci.getRawValue().trim(),
      dosage:      this.form.controls.dosage.getRawValue().trim(),
      forme:       this.form.controls.forme.getRawValue().trim(),
      laboratoire: this.form.controls.laboratoire.getRawValue().trim(),
      quantity:    Number(this.form.controls.quantity.getRawValue()),
      threshold:   Number(this.form.controls.threshold.getRawValue()),
      price:       Number(this.form.controls.price.getRawValue()),
    });
  }

  onCancel(): void  { this.cancelled.emit(); }
  onOverlayClick(): void { this.onCancel(); }

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }
}