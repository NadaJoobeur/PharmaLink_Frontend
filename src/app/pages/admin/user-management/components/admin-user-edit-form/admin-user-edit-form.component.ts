import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, SquarePen } from 'lucide-angular';

import {
  ADMIN_USER_DISPLAY_STATUS_LABELS,
  ADMIN_USER_ROLE_LABELS,
  ADMIN_USER_STATUS_LABELS,
  resolveAdminUserDisplayStatus
} from '../../../../../../core/admin/constants/admin-user.constants';
import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';
import { AdminAssistantPermission } from '../../../../../../core/admin/models/admin-user.types';
import { AdminUserUpdatePayload } from '../../../../../../core/admin/models/admin-user-update.model';
import {
  ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES,
  ADMIN_USER_ROLE_BADGE_STYLES,
  AdminUserBadgeStyle
} from '../../constants/user-badge.constants';
import { AdminBackButtonComponent } from '../../../../../shared/components/back-button/back-button.component';
import { AdminStatusBadgeComponent } from '../../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';
import { AdminUserAdminEditFieldsComponent } from '../admin-user-admin-edit-fields/admin-user-admin-edit-fields.component';
import { AdminUserAssistantEditFieldsComponent } from '../admin-user-assistant-edit-fields/admin-user-assistant-edit-fields.component';
import { AdminUserPatientEditFieldsComponent } from '../admin-user-patient-edit-fields/admin-user-patient-edit-fields.component';
import { AdminUserPharmacienEditFieldsComponent } from '../admin-user-pharmacien-edit-fields/admin-user-pharmacien-edit-fields.component';

type EditableAdminUserStatus = 'ACTIF' | 'SUSPENDED';

@Component({
  selector: 'app-admin-user-edit-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    AdminBackButtonComponent,
    AdminStatusBadgeComponent,
    AdminUserPatientEditFieldsComponent,
    AdminUserAdminEditFieldsComponent,
    AdminUserPharmacienEditFieldsComponent,
    AdminUserAssistantEditFieldsComponent
  ],
  templateUrl: './admin-user-edit-form.component.html',
  styleUrl: './admin-user-edit-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserEditFormComponent {
  private readonly fb = inject(FormBuilder);

  readonly editIcon = SquarePen;

  readonly user = input.required<AdminUserDetail>();
  readonly saving = input<boolean>(false);

  readonly cancel = output<void>();
  readonly save = output<AdminUserUpdatePayload>();

  // L admin ne peut modifier que les statuts metier visibles.
  readonly statusOptions: ReadonlyArray<{ value: EditableAdminUserStatus; label: string }> = [
    { value: 'ACTIF', label: ADMIN_USER_STATUS_LABELS.ACTIF },
    { value: 'SUSPENDED', label: ADMIN_USER_STATUS_LABELS.SUSPENDED }
  ];

  readonly form = this.fb.group({
    prenom: this.fb.control('', { nonNullable: true, validators: [Validators.required] }),
    nom: this.fb.control('', { nonNullable: true, validators: [Validators.required] }),
    email: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    telephone: this.fb.control<string | null>(null),
    statut: this.fb.control<EditableAdminUserStatus>('ACTIF', { nonNullable: true }),
    latitude: this.fb.control<number | null>(null),
    longitude: this.fb.control<number | null>(null),
    permissionReservations: this.fb.control(false, { nonNullable: true }),
    permissionStock: this.fb.control(false, { nonNullable: true }),
    permissionNotifications: this.fb.control(false, { nonNullable: true }),
    permissionReclamations: this.fb.control(false, { nonNullable: true })
  });

  readonly roleBadgeStyles = ADMIN_USER_ROLE_BADGE_STYLES;

  constructor() {
    effect(() => {
      const currentUser = this.user();

      this.form.patchValue({
        prenom: currentUser.prenom,
        nom: currentUser.nom,
        email: currentUser.email,
        telephone: currentUser.telephone,
        statut: this.getEditableStatus(currentUser),
        latitude: currentUser.latitude,
        longitude: currentUser.longitude,
        permissionReservations: currentUser.permissions?.includes('RESERVATIONS') ?? false,
        permissionStock: currentUser.permissions?.includes('STOCK') ?? false,
        permissionNotifications: currentUser.permissions?.includes('NOTIFICATIONS') ?? false,
        permissionReclamations: currentUser.permissions?.includes('RECLAMATIONS') ?? false
      }, { emitEvent: false });
    });
  }

  getStatusLabel(user: AdminUserDetail): string {
    return ADMIN_USER_DISPLAY_STATUS_LABELS[this.getResolvedStatus(user)];
  }

  getStatusStyle(user: AdminUserDetail): AdminUserBadgeStyle {
    return ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES[this.getResolvedStatus(user)];
  }

  isInheritedSuspension(user: AdminUserDetail): boolean {
    return user.displayStatus === 'SUSPENDU' && user.statut !== 'SUSPENDED';
  }

  getRoleLabel(role: AdminUserDetail['role']): string {
    return ADMIN_USER_ROLE_LABELS[role];
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    this.save.emit({
      prenom: raw.prenom,
      nom: raw.nom,
      email: raw.email,
      telephone: raw.telephone,
      statut: raw.statut,
      latitude: this.user().role === 'PATIENT' ? raw.latitude : null,
      longitude: this.user().role === 'PATIENT' ? raw.longitude : null,
      permissions: this.user().role === 'ASSISTANT' ? this.extractPermissions(raw) : null
    });
  }

  private extractPermissions(raw: ReturnType<typeof this.form.getRawValue>): ReadonlyArray<AdminAssistantPermission> {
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

  // Retourne le statut affiche calcule pour ce compte.
  private getResolvedStatus(user: AdminUserDetail) {
    return resolveAdminUserDisplayStatus(user.displayStatus, user.statut);
  }

  // Aligne le select d edition sur le statut reel visible dans l interface.
  private getEditableStatus(user: AdminUserDetail): EditableAdminUserStatus {
    return this.getResolvedStatus(user) === 'SUSPENDU' ? 'SUSPENDED' : 'ACTIF';
  }
}
