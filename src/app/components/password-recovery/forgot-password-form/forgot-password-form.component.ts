import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

interface ForgotPasswordFormModel {
  email: FormControl<string>;
}

@Component({
  selector: 'app-forgot-password-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './forgot-password-form.component.html',
  styleUrl: './forgot-password-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordFormComponent {
  private readonly fb = inject(FormBuilder);

  readonly loading = input(false);
  readonly errorMessage = input<string | null>(null);
  readonly initialEmail = input('');
  readonly submitEmail = output<string>();

  readonly form: FormGroup<ForgotPasswordFormModel> = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  constructor() {
    effect(() => {
      const email = this.initialEmail().trim();

      if (email.length > 0 && !this.form.controls.email.dirty) {
        this.form.controls.email.setValue(email);
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const email = this.form.controls.email.value.trim().toLowerCase();
    this.submitEmail.emit(email);
  }

  isEmailInvalid(): boolean {
    const control = this.form.controls.email;
    return control.invalid && control.touched;
  }

  getEmailError(): string {
    const control = this.form.controls.email;

    if (control.errors?.['required']) {
      return 'Veuillez renseigner votre adresse email.';
    }

    if (control.errors?.['email']) {
      return 'Veuillez renseigner une adresse email valide.';
    }

    return 'Adresse email invalide.';
  }
}
