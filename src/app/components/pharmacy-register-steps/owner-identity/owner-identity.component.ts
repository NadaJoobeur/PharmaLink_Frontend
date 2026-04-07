import { ChangeDetectionStrategy, Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-owner-identity',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './owner-identity.component.html',
  styleUrl: './owner-identity.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OwnerIdentityComponent implements OnInit {

  @Output() formReady = new EventEmitter<FormGroup>();

  private readonly fb = inject(FormBuilder);

  identityForm!: FormGroup;

  ngOnInit(): void {
    const nameValidators = [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(60),
      Validators.pattern(/^[a-zA-Z\u00C0-\u017F\s''\-]+$/)
    ];

    this.identityForm = this.fb.group({
      lastName: ['', nameValidators],
      firstName: ['', nameValidators],
      email: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/)
      ]],
      phone: ['', [
        Validators.required,
        Validators.pattern(/^[24579][0-9]{7}$/)
      ]]
    });

    this.formReady.emit(this.identityForm);
  }

  getFieldError(field: string): string {
    const errors = this.identityForm.get(field)?.errors;
    if (!errors) return '';

    if (errors['required'])  return 'Ce champ est obligatoire';
    if (errors['minlength']) return `Minimum ${errors['minlength'].requiredLength} caractères`;
    if (errors['maxlength']) return `Maximum ${errors['maxlength'].requiredLength} caractères`;

    if (errors['pattern']) {
      if (field === 'email') return 'Email invalide (ex: nom@domaine.com)';
      if (field === 'phone') return 'Numéro invalide (8 chiffres, commence par 2, 4, 5, 7 ou 9)';
      if (field === 'lastName' || field === 'firstName') return 'Ce champ ne doit contenir que des lettres';
    }

    return 'Champ invalide';
  }

  isFieldInvalid(field: string): boolean {
    const control = this.identityForm.get(field);
    return !!(control?.invalid && control?.touched);
  }
}
