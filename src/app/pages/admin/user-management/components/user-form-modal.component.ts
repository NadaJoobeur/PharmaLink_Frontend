import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, X } from 'lucide-angular';

import { AppUser, CreateUserPayload, UpdateUserPayload, UserRole } from '../../../../../core/admin/models/user.model';
import { USER_ROLE_OPTIONS } from '../../../../../core/admin/models/user-management.model';
import { passwordStrengthValidator } from '../../../../shared/validators/password-strength.validator';

interface UserFormControls {
  readonly prenom: FormControl<string>;
  readonly nom: FormControl<string>;
  readonly email: FormControl<string>;
  readonly password: FormControl<string>;
  readonly role: FormControl<UserRole>;
}

@Component({
  selector: 'app-user-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  templateUrl: './user-form-modal.component.html',
  styleUrl: './user-form-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserFormModalComponent {
  private readonly fb = inject(FormBuilder);

  readonly closeIcon = X;
  readonly roleOptions = USER_ROLE_OPTIONS;

  readonly visible = input<boolean>(false);
  readonly mode = input<'create' | 'edit'>('create');
  readonly user = input<AppUser | null>(null);

  readonly cancel = output<void>();
  readonly create = output<CreateUserPayload>();
  readonly update = output<UpdateUserPayload>();
  private readonly manualPasswordState = signal<boolean>(false);

  readonly isEdit = computed(() => this.mode() === 'edit');
  readonly isCreate = computed(() => !this.isEdit());
  readonly modalTitle = computed(() => (this.isEdit() ? 'Modifier un utilisateur' : 'Ajouter un utilisateur'));
  readonly submitLabel = computed(() => (this.isEdit() ? 'Enregistrer' : 'Creer'));
  readonly isManualPassword = computed(() => this.manualPasswordState());

  readonly form: FormGroup<UserFormControls> = this.fb.group({
    prenom: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    nom: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: this.fb.control('', { nonNullable: true, validators: [Validators.required, passwordStrengthValidator] }),
    role: this.fb.control<UserRole>('patient', { nonNullable: true, validators: [Validators.required] })
  });

  private generatePassword(length: number = 14): string {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghijkmnopqrstuvwxyz';
    const numbers = '23456789';
    const special = '@$!%*?&._-#/';

    const required = [
      upper[Math.floor(Math.random() * upper.length)],
      lower[Math.floor(Math.random() * lower.length)],
      numbers[Math.floor(Math.random() * numbers.length)],
      special[Math.floor(Math.random() * special.length)]
    ];

    const pool = `${upper}${lower}${numbers}${special}`;
    for (let index = required.length; index < length; index += 1) {
      required.push(pool[Math.floor(Math.random() * pool.length)]);
    }

    return required
      .sort(() => Math.random() - 0.5)
      .join('');
  }

  useGeneratedPassword(): void {
    if (this.isEdit()) {
      return;
    }

    this.form.controls.password.setValue(this.generatePassword());
    this.form.controls.password.markAsTouched();
    this.form.controls.password.updateValueAndValidity();
  }

  setManualPasswordMode(): void {
    if (this.isEdit()) {
      return;
    }

    this.manualPasswordState.set(true);
    this.form.controls.password.setValue('');
    this.form.controls.password.markAsUntouched();
  }

  setGeneratedPasswordMode(): void {
    if (this.isEdit()) {
      return;
    }

    this.manualPasswordState.set(false);
    this.useGeneratedPassword();
  }

  constructor() {
    effect(() => {
      const currentUser = this.user();
      const currentMode = this.mode();

      if (!this.visible()) {
        return;
      }

      this.form.reset({
        prenom: '',
        nom: '',
        email: '',
        password: '',
        role: 'patient'
      });

      if (currentMode === 'edit' && currentUser) {
        this.form.patchValue({
          prenom: currentUser.prenom,
          nom: currentUser.nom,
          email: currentUser.email,
          role: currentUser.role,
          password: ''
        });
        this.form.controls.password.clearValidators();
      } else {
        this.manualPasswordState.set(false);
        this.form.controls.password.setValidators([Validators.required, passwordStrengthValidator]);
        this.form.controls.password.setValue(this.generatePassword());
      }

      this.form.controls.password.updateValueAndValidity();
      this.form.markAsPristine();
      this.form.markAsUntouched();
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    if (this.isEdit()) {
      this.update.emit({
        prenom: value.prenom,
        nom: value.nom,
        email: value.email,
        role: value.role
      });
      return;
    }

    this.create.emit({
      prenom: value.prenom,
      nom: value.nom,
      email: value.email,
      password: value.password,
      role: value.role
    });
  }
}