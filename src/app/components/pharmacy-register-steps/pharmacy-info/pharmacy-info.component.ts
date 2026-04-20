import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

function timeRangeValidator(group: AbstractControl): ValidationErrors | null {
  const open = group.get('openingTime')?.value;
  const close = group.get('closingTime')?.value;

  if (!open || !close) {
    return null;
  }

  const toMins = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  return toMins(close) > toMins(open) ? null : { invalidRange: true };
}

@Component({
  selector: 'app-pharmacy-info',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './pharmacy-info.component.html',
  styleUrl: './pharmacy-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyInfoComponent implements OnInit {
  @Input() form: FormGroup | null = null;
  @Input() showTitle = true;

  @Output() formReady = new EventEmitter<FormGroup>();

  private readonly fb = inject(FormBuilder);

  pharmacyForm!: FormGroup;

  ngOnInit(): void {
    this.pharmacyForm =
      this.form ??
      this.fb.group(
        {
          pharmacyName: [
            '',
            [
              Validators.required,
              Validators.minLength(3),
              Validators.maxLength(80),
              Validators.pattern(/^[a-zA-Z\u00C0-\u017F\s''\-]+$/),
            ],
          ],
          pharmacyPhone: [
            '',
            [Validators.required, Validators.pattern(/^[24579][0-9]{7}$/)],
          ],
          openingTime: ['08:00', Validators.required],
          closingTime: ['22:00', Validators.required],
        },
        { validators: timeRangeValidator }
      );

    this.formReady.emit(this.pharmacyForm);
  }

  protected isTimeRangeInvalid(): boolean {
    const g = this.pharmacyForm;
    return !!(
      g.errors?.['invalidRange'] &&
      g.get('openingTime')?.touched &&
      g.get('closingTime')?.touched
    );
  }

  protected isFieldInvalid(field: string): boolean {
    const control = this.pharmacyForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  protected getFieldError(field: string): string {
    const errors = this.pharmacyForm.get(field)?.errors;
    if (!errors) return '';

    if (errors['required']) return 'Ce champ est obligatoire';
    if (errors['minlength']) {
      return `Minimum ${errors['minlength'].requiredLength} caracteres`;
    }
    if (errors['maxlength']) {
      return `Maximum ${errors['maxlength'].requiredLength} caracteres`;
    }

    if (errors['pattern']) {
      if (field === 'pharmacyName') {
        return 'Le nom ne doit contenir que des lettres';
      }

      if (field === 'pharmacyPhone') {
        return 'Numero invalide (8 chiffres, commence par 2, 4, 5, 7 ou 9)';
      }
    }

    return 'Champ invalide';
  }
}
