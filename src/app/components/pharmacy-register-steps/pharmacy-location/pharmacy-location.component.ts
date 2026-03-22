import { Component, OnInit, Output, EventEmitter, inject, ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-pharmacy-location',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './pharmacy-location.component.html',
  styleUrl: './pharmacy-location.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyLocationComponent implements OnInit {

  @Output() formReady = new EventEmitter<FormGroup>();

  private readonly fb = inject(FormBuilder);

  locationForm!: FormGroup;

  ngOnInit(): void {
    this.locationForm = this.fb.group({
      numeroBatiment: ['', [Validators.required, Validators.pattern(/^[0-9]+$/)]],
      rue:            ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z0-9\u00C0-\u017F\s''\-,.]+$/)]],
      ville:          ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-Z\u00C0-\u017F\s''\-]+$/)]],
      codePostal:     ['', [Validators.required, Validators.pattern(/^[0-9]{4}$/)]],
      pays:           ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-Z\u00C0-\u017F\s''\-]+$/)]]
    });

    this.formReady.emit(this.locationForm);
  }

  isFieldInvalid(field: string): boolean {
    const control = this.locationForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  getFieldError(field: string): string {
    const errors = this.locationForm.get(field)?.errors;
    if (!errors) return '';

    if (errors['required'])  return 'Ce champ est obligatoire';
    if (errors['minlength']) return `Minimum ${errors['minlength'].requiredLength} caractères`;
    if (errors['pattern']) {
      if (field === 'numeroBatiment') return 'Le numéro doit contenir uniquement des chiffres';
      if (field === 'rue')            return 'La rue peut contenir lettres, chiffres et tirets';
      if (field === 'ville')          return 'La ville doit contenir uniquement des lettres';
      if (field === 'codePostal')     return 'Code postal invalide (4 chiffres requis)';
      if (field === 'pays')           return 'Le pays doit contenir uniquement des lettres';
    }

    return 'Champ invalide';
  }
}
