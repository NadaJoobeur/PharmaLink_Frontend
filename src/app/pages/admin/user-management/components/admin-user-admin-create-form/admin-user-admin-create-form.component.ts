import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import {
  AdminCreateAdminPayload,
  AdminPasswordMode,
} from '../../../../../../core/admin/models/admin-user-create.model';
import { passwordStrengthValidator } from '../../../../../shared/validators/password-strength.validator';

@Component({
  selector: 'app-admin-user-admin-create-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './admin-user-admin-create-form.component.html',
  styleUrl: './admin-user-admin-create-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserAdminCreateFormComponent {
  private readonly fb = inject(FormBuilder);

  readonly saving = input<boolean>(false);
  readonly submitCreate = output<AdminCreateAdminPayload>();

  readonly passwordModeOptions: ReadonlyArray<{
    value: AdminPasswordMode;
    label: string;
    helper: string;
  }> = [
    {
      value: 'MANUAL',
      label: 'Mot de passe manuel',
      helper: 'L administrateur saisit le mot de passe maintenant.'
    },
    {
      value: 'GENERATED',
      label: 'Mot de passe genere',
      helper: 'Le backend génère le mot de passe et le renvoie dans le message de succès.'
    }
  ];

  readonly form = this.fb.group({
    prenom: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)]
    }),
    nom: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)]
    }),
    email: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    telephone: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)]
    }),
    passwordMode: this.fb.control<AdminPasswordMode>('MANUAL', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    password: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, passwordStrengthValidator]
    })
  });

  readonly isManualMode = computed(() => this.form.controls.passwordMode.value === 'MANUAL');

  constructor() {
    this.form.controls.passwordMode.valueChanges.subscribe((mode) => {
      if (mode === 'MANUAL') {
        this.form.controls.password.setValidators([Validators.required, passwordStrengthValidator]);
      } else {
        this.form.controls.password.clearValidators();
        this.form.controls.password.setValue('');
      }

      this.form.controls.password.updateValueAndValidity();
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    this.submitCreate.emit({
      prenom: raw.prenom.trim(),
      nom: raw.nom.trim(),
      email: raw.email.trim(),
      telephone: raw.telephone.trim(),
      passwordMode: raw.passwordMode,
      password: raw.passwordMode === 'MANUAL' ? raw.password.trim() : null
    });
  }
}

