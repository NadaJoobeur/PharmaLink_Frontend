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
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-pharmacy-location',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './pharmacy-location.component.html',
  styleUrl: './pharmacy-location.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyLocationComponent implements OnInit {
  @Input() form: FormGroup | null = null;
  @Input() showTitle = true;

  @Output() formReady = new EventEmitter<FormGroup>();

  private readonly fb = inject(FormBuilder);

  locationForm!: FormGroup;

  ngOnInit(): void {
    this.locationForm =
      this.form ??
      this.fb.group({
        numeroBatiment: [
          '',
          [Validators.required, Validators.pattern(/^[0-9]+$/)],
        ],
        rue: [
          '',
          [
            Validators.required,
            Validators.minLength(3),
            Validators.pattern(/^[a-zA-Z0-9\u00C0-\u017F\s''\-,.]+$/),
          ],
        ],
        ville: [
          '',
          [
            Validators.required,
            Validators.minLength(2),
            Validators.pattern(/^[a-zA-Z\u00C0-\u017F\s''\-]+$/),
          ],
        ],
        codePostal: [
          '',
          [Validators.required, Validators.pattern(/^[0-9]{4}$/)],
        ],
        pays: [
          '',
          [
            Validators.required,
            Validators.minLength(2),
            Validators.pattern(/^[a-zA-Z\u00C0-\u017F\s''\-]+$/),
          ],
        ],
      });

    this.formReady.emit(this.locationForm);
  }

  protected isFieldInvalid(field: string): boolean {
    const control = this.locationForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  protected getFieldError(field: string): string {
    const errors = this.locationForm.get(field)?.errors;
    if (!errors) return '';

    if (errors['required']) return 'Ce champ est obligatoire';
    if (errors['minlength']) {
      return `Minimum ${errors['minlength'].requiredLength} caracteres`;
    }

    if (errors['pattern']) {
      if (field === 'numeroBatiment') {
        return 'Le numero doit contenir uniquement des chiffres';
      }
      if (field === 'rue') {
        return 'La rue peut contenir lettres, chiffres et tirets';
      }
      if (field === 'ville') {
        return 'La ville doit contenir uniquement des lettres';
      }
      if (field === 'codePostal') {
        return 'Code postal invalide (4 chiffres requis)';
      }
      if (field === 'pays') {
        return 'Le pays doit contenir uniquement des lettres';
      }
    }

    return 'Champ invalide';
  }
}
