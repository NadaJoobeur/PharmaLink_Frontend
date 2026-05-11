import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LucideAngularModule, ShieldCheck, X } from 'lucide-angular';

import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';
import {
  AdminAssistantPermission,
  ADMIN_USER_ROLES,
  AdminUserRole,
} from '../../../../../../core/admin/models/admin-user.types';
import {
  AdminRoleChangeMode,
  AdminRoleChangePayload,
} from '../../../../../../core/admin/models/admin-role-change.model';
import { AdminUserPharmacyOption } from '../../../../../../core/admin/models/admin-user-pharmacy-option.model';
import { ADMIN_USER_ROLE_LABELS } from '../../../../../../core/admin/constants/admin-user.constants';

// Roles qui necessitent une pharmacie lors d un changement de role.
const ROLES_AVEC_PHARMACIE: ReadonlySet<AdminUserRole> = new Set([
  'PHARMACIEN',
  'ASSISTANT',
]);

interface RoleChangeFormControls {
  readonly nouveauRole: FormControl<AdminUserRole>;
  readonly mode: FormControl<AdminRoleChangeMode>;
  readonly dateFinRoleTemporaire: FormControl<string>;
  readonly pharmacieId: FormControl<string>;
  readonly permissionReservations: FormControl<boolean>;
  readonly permissionStock: FormControl<boolean>;
  readonly permissionNotifications: FormControl<boolean>;
  readonly permissionReclamations: FormControl<boolean>;
}

// Modale de changement de role : gere le mode definitif/temporaire, la pharmacie et les permissions.
@Component({
  selector: 'app-admin-role-change-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  templateUrl: './admin-role-change-modal.component.html',
  styleUrl: './admin-role-change-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminRoleChangeModalComponent {
  private readonly fb = inject(FormBuilder);

  readonly closeIcon = X;
  readonly roleIcon = ShieldCheck;

  readonly user = input.required<AdminUserDetail>();
  readonly pharmacies = input<ReadonlyArray<AdminUserPharmacyOption>>([]);
  readonly pharmaciesLoading = input<boolean>(false);
  readonly submitting = input<boolean>(false);

  readonly cancel = output<void>();
  readonly confirmed = output<AdminRoleChangePayload>();

  readonly roleOptions = ADMIN_USER_ROLES;
  readonly roleLabels = ADMIN_USER_ROLE_LABELS;

  readonly form: FormGroup<RoleChangeFormControls> = this.fb.group({
    nouveauRole: this.fb.control<AdminUserRole>('PATIENT', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    mode: this.fb.control<AdminRoleChangeMode>('DEFINITIF', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    dateFinRoleTemporaire: this.fb.control('', { nonNullable: true }),
    pharmacieId: this.fb.control('', { nonNullable: true }),
    permissionReservations: this.fb.control(false, { nonNullable: true }),
    permissionStock: this.fb.control(false, { nonNullable: true }),
    permissionNotifications: this.fb.control(false, { nonNullable: true }),
    permissionReclamations: this.fb.control(false, { nonNullable: true }),
  });

  // Convertit les changements du formulaire en signal Angular pour activer la reactivite des computed().
  // IMPORTANT : computed() ne detecte que les signals — form.value n est pas un signal natif.
  private readonly formValue = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  // Vrai si le nouveau role selectionne requiert une pharmacie.
  readonly showPharmacieField = computed(() =>
    ROLES_AVEC_PHARMACIE.has(this.formValue().nouveauRole ?? 'PATIENT')
  );

  // Vrai si le nouveau role est ASSISTANT (affiche les permissions).
  readonly showPermissionsField = computed(
    () => this.formValue().nouveauRole === 'ASSISTANT'
  );

  // Vrai si le mode choisi est TEMPORAIRE (affiche le calendrier de restauration).
  readonly showDateField = computed(
    () => this.formValue().mode === 'TEMPORAIRE'
  );

  // Vrai si le pharmacien courant quitte sa pharmacie : elle n aura plus de pharmacien actif.
  readonly showPharmacienWarning = computed(() => {
    const u = this.user();
    return (
      u.role === 'PHARMACIEN' &&
      u.pharmacieId != null &&
      this.formValue().nouveauRole !== 'PHARMACIEN'
    );
  });

  constructor() {
    // Reinitialise le formulaire a chaque ouverture et pre-selectionne le role courant.
    effect(() => {
      const currentUser = this.user();

      this.form.reset({
        nouveauRole: currentUser.role,
        mode: 'DEFINITIF',
        dateFinRoleTemporaire: '',
        pharmacieId: currentUser.pharmacieId
          ? String(currentUser.pharmacieId)
          : '',
        permissionReservations: false,
        permissionStock: false,
        permissionNotifications: false,
        permissionReclamations: false,
      });

      this.form.markAsPristine();
      this.form.markAsUntouched();
      this.syncValidators();
    });

    // Reajuste les validateurs a chaque changement du formulaire.
    effect(() => {
      // formValue() est un signal : cet effect se re-execute a chaque changement de valeur du form.
      this.formValue();
      this.syncValidators();
    });
  }

  // Met a jour les validateurs selon le role et le mode courants.
  private syncValidators(): void {
    const { mode, dateFinRoleTemporaire, nouveauRole, pharmacieId } =
      this.form.controls;

    // Date de restauration obligatoire uniquement en mode temporaire.
    if (mode.value === 'TEMPORAIRE') {
      dateFinRoleTemporaire.setValidators([Validators.required]);
    } else {
      dateFinRoleTemporaire.clearValidators();
    }

    // Pharmacie obligatoire si le role cible est PHARMACIEN ou ASSISTANT.
    if (ROLES_AVEC_PHARMACIE.has(nouveauRole.value)) {
      pharmacieId.setValidators([Validators.required]);
    } else {
      pharmacieId.clearValidators();
    }

    dateFinRoleTemporaire.updateValueAndValidity({ emitEvent: false });
    pharmacieId.updateValueAndValidity({ emitEvent: false });
  }

  // Construit et emet le payload si le formulaire est valide.
  onSubmit(): void {
    if (this.submitting()) {
      return;
    }

    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const definitif = raw.mode === 'DEFINITIF';

    const payload: AdminRoleChangePayload = {
      nouveauRole: raw.nouveauRole,
      definitif,
      dateFinRoleTemporaire: definitif ? null : raw.dateFinRoleTemporaire,
      pharmacieId: ROLES_AVEC_PHARMACIE.has(raw.nouveauRole)
        ? Number(raw.pharmacieId)
        : null,
      permissions:
        raw.nouveauRole === 'ASSISTANT' ? this.buildPermissions(raw) : null,
    };

    this.confirmed.emit(payload);
  }

  // Extrait les permissions cochees dans un tableau readonly.
  private buildPermissions(
    raw: ReturnType<typeof this.form.getRawValue>
  ): ReadonlyArray<AdminAssistantPermission> {
    const perms: AdminAssistantPermission[] = [];

    if (raw.permissionReservations) perms.push('RESERVATIONS');
    if (raw.permissionStock) perms.push('STOCK');
    if (raw.permissionNotifications) perms.push('NOTIFICATIONS');
    if (raw.permissionReclamations) perms.push('RECLAMATIONS');

    return perms;
  }

  // Retourne true si un champ est invalide et a ete touche.
  protected showError(control: FormControl): boolean {
    return !!(control.invalid && (control.touched || control.dirty));
  }
}
