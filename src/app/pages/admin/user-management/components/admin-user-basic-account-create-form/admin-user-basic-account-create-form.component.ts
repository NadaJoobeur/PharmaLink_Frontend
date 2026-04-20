import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import {
  AdminCreateAdminPayload,
  AdminCreatePatientPayload,
  AdminCreatePharmacienForExistingPharmacyPayload,
  AdminCreatePharmacienWithNewPharmacyPayload,
  AdminManagedUserCreateBasePayload,
  AdminPasswordMode,
} from '../../../../../../core/admin/models/admin-user-create.model';
import { AdminUserPharmacyOption } from '../../../../../../core/admin/models/admin-user-pharmacy-option.model';
import { passwordStrengthValidator } from '../../../../../shared/validators/password-strength.validator';
import { AdminUserAccessModeFieldsComponent } from '../admin-user-access-mode-fields/admin-user-access-mode-fields.component';
import { AdminUserPharmacySelectFieldComponent } from '../admin-user-pharmacy-select-field/admin-user-pharmacy-select-field.component';

// Porte le formulaire reutilisable des creations basees sur les champs communs.
@Component({
  selector: 'app-admin-user-basic-account-create-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    AdminUserAccessModeFieldsComponent,
    AdminUserPharmacySelectFieldComponent,
  ],
  templateUrl: './admin-user-basic-account-create-form.component.html',
  styleUrl: './admin-user-basic-account-create-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUserBasicAccountCreateFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly submitLabel = input.required<string>();
  readonly helperMessage = input<string>('');
  readonly saving = input<boolean>(false);
  readonly showPharmacyName = input<boolean>(false);
  readonly showPharmacySelect = input<boolean>(false);
  readonly pharmacies = input<ReadonlyArray<AdminUserPharmacyOption>>([]);
  readonly isLoadingPharmacies = input<boolean>(false);

  readonly cancel = output<void>();
  readonly submitCreate =
    output<
      | AdminCreateAdminPayload
      | AdminCreatePatientPayload
      | AdminCreatePharmacienWithNewPharmacyPayload
      | AdminCreatePharmacienForExistingPharmacyPayload
    >();

  readonly hasSelectablePharmacies = computed(() => this.pharmacies().length > 0);

  readonly form = this.fb.group({
    pharmacyName: this.fb.control('', {
      nonNullable: true,
      validators: [],
    }),
    pharmacieId: this.fb.control('', {
      nonNullable: true,
      validators: [],
    }),
    prenom: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    nom: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    email: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    telephone: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    passwordMode: this.fb.control<AdminPasswordMode>('MANUAL', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    password: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, passwordStrengthValidator],
    }),
  });

  constructor() {
    this.syncOptionalFields();

    this.form.controls.passwordMode.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((mode) => {
        const passwordControl = this.form.controls.password;

        if (mode === 'GENERATED') {
          passwordControl.setValue('');
          passwordControl.clearValidators();
        } else {
          passwordControl.setValidators([Validators.required, passwordStrengthValidator]);
        }

        passwordControl.updateValueAndValidity({ emitEvent: false });
      });
  }

  ngOnChanges(): void {
    this.syncOptionalFields();
  }

  submit(): void {
    if (!this.canSubmit()) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    const basePayload: AdminManagedUserCreateBasePayload = {
      prenom: raw.prenom.trim(),
      nom: raw.nom.trim(),
      email: raw.email.trim(),
      telephone: raw.telephone.trim(),
      passwordMode: raw.passwordMode,
      password: raw.passwordMode === 'MANUAL' ? raw.password.trim() : null,
    };

    if (this.showPharmacyName()) {
      this.submitCreate.emit({
        ...basePayload,
        pharmacyName: raw.pharmacyName.trim(),
      });
      return;
    }

    if (this.showPharmacySelect()) {
      this.submitCreate.emit({
        ...basePayload,
        pharmacieId: Number.parseInt(raw.pharmacieId, 10),
      });
      return;
    }

    this.submitCreate.emit(basePayload);
  }

  protected hasControlError(
    controlName: 'prenom' | 'nom' | 'email' | 'telephone' | 'pharmacyName'
  ): boolean {
    const control = this.form.controls[controlName];
    return !!(control.invalid && (control.touched || control.dirty));
  }

  protected isControlValid(
    controlName: 'prenom' | 'nom' | 'email' | 'telephone' | 'pharmacyName'
  ): boolean {
    const control = this.form.controls[controlName];
    return control.valid && (control.touched || control.dirty);
  }

  protected canSubmit(): boolean {
    return this.form.valid && (!this.showPharmacySelect() || this.hasSelectablePharmacies()) && !this.saving();
  }

  private syncOptionalFields(): void {
    if (this.showPharmacyName()) {
      this.form.controls.pharmacyName.setValidators([
        Validators.required,
        Validators.minLength(3),
      ]);
    } else {
      this.form.controls.pharmacyName.clearValidators();
      this.form.controls.pharmacyName.setValue('');
    }

    if (this.showPharmacySelect()) {
      this.form.controls.pharmacieId.setValidators([Validators.required]);
    } else {
      this.form.controls.pharmacieId.clearValidators();
      this.form.controls.pharmacieId.setValue('');
    }

    this.form.controls.pharmacyName.updateValueAndValidity({
      emitEvent: false,
    });
    this.form.controls.pharmacieId.updateValueAndValidity({
      emitEvent: false,
    });
  }
}
