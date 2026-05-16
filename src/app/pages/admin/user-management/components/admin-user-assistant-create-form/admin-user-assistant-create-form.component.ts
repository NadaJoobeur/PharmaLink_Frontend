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
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

import {
  AdminCreateAssistantPayload,
  AdminPasswordMode,
} from '../../../../../../core/admin/models/admin-user-create.model';
import { AdminUserPharmacyOption } from '../../../../../../core/admin/models/admin-user-pharmacy-option.model';
import { AdminAssistantPermission } from '../../../../../../core/admin/models/admin-user.types';
import { passwordStrengthValidator } from '../../../../../shared/validators/password-strength.validator';
import { AdminUserAccessModeFieldsComponent } from '../admin-user-access-mode-fields/admin-user-access-mode-fields.component';
import { AdminUserPharmacySelectFieldComponent } from '../admin-user-pharmacy-select-field/admin-user-pharmacy-select-field.component';

// Verifie qu au moins une permission assistant est selectionnee.
function permissionsRequiredValidator(
  group: AbstractControl
): ValidationErrors | null {
  const hasPermission = [
    'permissionReservations',
    'permissionStock',
    'permissionNotifications',
    'permissionReclamations',
  ].some((controlName) => group.get(controlName)?.value === true);

  return hasPermission ? null : { permissionsRequired: true };
}

@Component({
  selector: 'app-admin-user-assistant-create-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    AdminUserAccessModeFieldsComponent,
    AdminUserPharmacySelectFieldComponent,
  ],
  templateUrl: './admin-user-assistant-create-form.component.html',
  styleUrl: './admin-user-assistant-create-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUserAssistantCreateFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly submitLabel = input.required<string>();
  readonly helperMessage = input<string>('');
  readonly saving = input<boolean>(false);
  readonly pharmacies = input<ReadonlyArray<AdminUserPharmacyOption>>([]);
  readonly isLoadingPharmacies = input<boolean>(false);

  readonly cancel = output<void>();
  readonly submitCreate = output<AdminCreateAssistantPayload>();

 readonly permissionOptions: ReadonlyArray<{
  value: AdminAssistantPermission;
  label: string;
  description: string;
  controlName:
    | 'permissionReservations'
    | 'permissionStock'
    | 'permissionNotifications'
    | 'permissionReclamations';
}> = [
  {
    value: 'RESERVATIONS',
    label: 'Reservations',
    description: 'Gestion des reservations.',
    controlName: 'permissionReservations',
  },
  {
    value: 'STOCK',
    label: 'Stock',
    description: 'Suivi et mouvements de stock.',
    controlName: 'permissionStock',
  },
  {
    value: 'NOTIFICATIONS',
    label: 'Notifications',
    description: 'Alertes et notifications.',
    controlName: 'permissionNotifications',
  },
  {
    value: 'RECLAMATIONS',
    label: 'Reclamations',
    description: 'Soumission et suivi des réclamations.',
    controlName: 'permissionReclamations',
  },
];


  readonly form = this.fb.group(
    {
      pharmacieId: this.fb.control('', {
        nonNullable: true,
        validators: [Validators.required],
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
      permissionReservations: this.fb.control(false, { nonNullable: true }),
      permissionStock: this.fb.control(false, { nonNullable: true }),
      permissionNotifications: this.fb.control(false, { nonNullable: true }),
      permissionReclamations: this.fb.control(false, { nonNullable: true }),
    },
    {
      validators: [permissionsRequiredValidator],
    }
  );

  readonly hasPharmacies = computed(() => this.pharmacies().length > 0);

  constructor() {
    this.form.controls.passwordMode.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((mode) => {
        const passwordControl = this.form.controls.password;

        if (mode === 'MANUAL') {
          passwordControl.setValidators([Validators.required, passwordStrengthValidator]);
        } else {
          passwordControl.clearValidators();
          passwordControl.setValue('');
        }

        passwordControl.updateValueAndValidity({
          emitEvent: false,
        });
      });
  }

  submit(): void {
    if (!this.canSubmit()) {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
      return;
    }

    const raw = this.form.getRawValue();

    this.submitCreate.emit({
      pharmacieId: Number.parseInt(raw.pharmacieId, 10),
      prenom: raw.prenom.trim(),
      nom: raw.nom.trim(),
      email: raw.email.trim(),
      telephone: raw.telephone.trim(),
      passwordMode: raw.passwordMode,
      password: raw.passwordMode === 'MANUAL' ? raw.password.trim() : null,
      permissions: this.resolvePermissions(raw),
    });
  }

  protected hasControlError(
    controlName: 'prenom' | 'nom' | 'email' | 'telephone'
  ): boolean {
    const control = this.form.controls[controlName];
    return !!(control.invalid && (control.touched || control.dirty));
  }

  protected isControlValid(
    controlName: 'prenom' | 'nom' | 'email' | 'telephone'
  ): boolean {
    const control = this.form.controls[controlName];
    return control.valid && (control.touched || control.dirty);
  }

  protected showPermissionsError(): boolean {
    return !!(
      this.form.errors?.['permissionsRequired'] &&
      (this.form.touched || this.form.dirty)
    );
  }

  protected canSubmit(): boolean {
    return this.form.valid && this.hasPharmacies() && !this.saving();
  }

  private resolvePermissions(raw: {
  permissionReservations: boolean;
  permissionStock: boolean;
  permissionNotifications: boolean;
  permissionReclamations: boolean;
}): ReadonlyArray<AdminAssistantPermission> {
  const permissions: AdminAssistantPermission[] = [];

  if (raw.permissionReservations) {
    permissions.push('RESERVATIONS');
  }

  if (raw.permissionStock) {
    permissions.push('STOCK');
  }

  if (raw.permissionNotifications) {
    permissions.push('NOTIFICATIONS');
  }

  if (raw.permissionReclamations) {
    permissions.push('RECLAMATIONS');
  }

  return permissions;
}

}

