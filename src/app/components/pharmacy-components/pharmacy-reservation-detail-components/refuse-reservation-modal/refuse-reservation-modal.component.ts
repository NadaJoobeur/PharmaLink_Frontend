import { ChangeDetectionStrategy, Component, input, output, OnInit, inject } from '@angular/core';
import {  AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors } from '@angular/forms';

export interface RefusalFormValue {
  selectedReason: string;
  customMessage:  string;
}

interface RefusalForm {
  selectedReason: FormControl<string>;
  customMessage:  FormControl<string>;
}

const PREDEFINED_REASONS: string[] = [
  'Médicament en rupture de stock',
  'Ordonnance non conforme ou illisible',
  'Dosage demandé non disponible',
  'Quantité demandée trop importante',
  'Médicament nécessitant une ordonnance (non fournie)',
];

@Component({
  selector: 'app-refuse-reservation-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './refuse-reservation-modal.component.html',
  styleUrl: './refuse-reservation-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RefuseReservationModalComponent implements OnInit {

  private readonly fb = inject(FormBuilder);

  readonly visible   = input.required<boolean>();
  readonly refused   = output<RefusalFormValue>();
  readonly cancelled = output<void>();

  readonly predefinedReasons = PREDEFINED_REASONS;

  form!: FormGroup<RefusalForm>;

  ngOnInit(): void {
    this.form = this.fb.group<RefusalForm>({
      selectedReason: this.fb.nonNullable.control(''),
      customMessage:  this.fb.nonNullable.control(''),
    }, { validators: this.atLeastOneReasonValidator });
  }

  // AbstractControl ici — on caste en FormGroup à l'intérieur
  private atLeastOneReasonValidator(control: AbstractControl): ValidationErrors | null {
    const group    = control as FormGroup;
    const selected = group.get('selectedReason')?.value?.trim();
    const custom   = group.get('customMessage')?.value?.trim();
    return selected || custom ? null : { noReason: true };
  }

  selectReason(reason: string): void {
    this.form.patchValue({ selectedReason: reason });
  }

  get isSubmitDisabled(): boolean {
    return this.form.invalid;
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.refused.emit(this.form.getRawValue());
    this.form.reset();
  }

  onCancel(): void {
    this.form.reset();
    this.cancelled.emit();
  }
}