import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  inject,
  signal,
} from '@angular/core';
import { AdminAlertBannerComponent } from '../../../../../shared/components/admin/admin-alert-banner/admin-alert-banner.component';
import { AdminPageHeaderComponent } from '../../../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { AdminBackButtonComponent } from '../../../../../shared/components/back-button/back-button.component';
import { AdminSuccessToastComponent } from '../../../../../shared/components/admin/admin-success-toast/admin-success-toast.component';
import { AdminUserCreationTypePickerComponent } from '../../components/admin-user-creation-type-picker/admin-user-creation-type-picker.component';
import { AdminUserBasicAccountCreateFormComponent } from '../../components/admin-user-basic-account-create-form/admin-user-basic-account-create-form.component';
import { AdminUserAssistantCreateFormComponent } from '../../components/admin-user-assistant-create-form/admin-user-assistant-create-form.component';
import { AdminUserCreateFacade } from './admin-user-create.facade';
import { AdminUserCreationType } from '../../../../../../core/admin/models/admin-user-creation-type.model';
import {
  AdminCreateAdminPayload,
  AdminCreateAssistantPayload,
  AdminManagedUserCreateBasePayload,
  AdminCreatePatientPayload,
  AdminCreatePharmacienForExistingPharmacyPayload,
  AdminCreatePharmacienWithNewPharmacyPayload,
} from '../../../../../../core/admin/models/admin-user-create.model';

interface AdminUserCreateToastContext {
  readonly fullName: string;
  readonly email: string;
}

@Component({
  selector: 'app-admin-user-create-page',
  standalone: true,
  imports: [
    AdminAlertBannerComponent,
    AdminPageHeaderComponent,
    AdminBackButtonComponent,
    AdminSuccessToastComponent,
    AdminUserCreationTypePickerComponent,
    AdminUserBasicAccountCreateFormComponent,
    AdminUserAssistantCreateFormComponent,
  ],
  templateUrl: './admin-user-create-page.component.html',
  styleUrl: './admin-user-create-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AdminUserCreateFacade],
})
export class AdminUserCreatePageComponent implements OnDestroy {
  readonly facade = inject(AdminUserCreateFacade);
  readonly formSwitching = signal(false);
  private readonly successToastContext =
    signal<AdminUserCreateToastContext | null>(null);
  readonly successToastMessage = computed(() => {
    if (!this.facade.success()) {
      return '';
    }

    const toastContext = this.successToastContext();

    if (toastContext?.fullName) {
      return `L'utilisateur ${toastContext.fullName} a été créé avec succès.`;
    }

    return 'Le compte a été créé avec succès.';
  });
  private switchTimer: number | null = null;

  protected submitBasicForm(
    payload:
      | AdminCreateAdminPayload
      | AdminCreatePatientPayload
      | AdminCreatePharmacienWithNewPharmacyPayload
      | AdminCreatePharmacienForExistingPharmacyPayload
  ): void {
    this.storeSuccessToastContext(payload);

    switch (this.facade.selectedType()) {
      case 'ADMIN':
        this.facade.createAdmin(payload as AdminCreateAdminPayload);
        break;
      case 'PATIENT':
        this.facade.createPatient(payload as AdminCreatePatientPayload);
        break;
      case 'NEW_PHARMACY_PHARMACIEN':
        this.facade.createPharmacienWithNewPharmacy(
          payload as AdminCreatePharmacienWithNewPharmacyPayload
        );
        break;
      case 'EXISTING_PHARMACY_PHARMACIEN':
        this.facade.createPharmacienForExistingPharmacy(
          payload as AdminCreatePharmacienForExistingPharmacyPayload
        );
        break;
      default:
        break;
    }
  }

  protected submitAssistantForm(payload: AdminCreateAssistantPayload): void {
    this.storeSuccessToastContext(payload);
    this.facade.createAssistant(payload);
  }

  protected successToastDetails(): ReadonlyArray<string> {
    const success = this.facade.success();
    const toastContext = this.successToastContext();

    if (!success) {
      return [];
    }

    if (success.emailSent) {
      return toastContext?.email
        ? [`Une invitation a été envoyée à ${toastContext.email}.`]
        : ['Une invitation a été envoyée par e-mail.'];
    }

    return ["Le compte a été créé, mais l'invitation par e-mail n'a pas pu être envoyée."];
  }

  protected clearSuccessToast(): void {
    this.successToastContext.set(null);
    this.facade.clearSuccess();
  }

  protected onSelectType(type: AdminUserCreationType): void {
    if (type === this.facade.selectedType()) {
      return;
    }

    this.facade.setType(type);
    this.formSwitching.set(true);

    if (this.switchTimer !== null) {
      window.clearTimeout(this.switchTimer);
    }

    this.switchTimer = window.setTimeout(() => {
      this.formSwitching.set(false);
      this.switchTimer = null;
    }, 200);
  }

  ngOnDestroy(): void {
    if (this.switchTimer !== null) {
      window.clearTimeout(this.switchTimer);
    }
  }

  private storeSuccessToastContext(
    payload: AdminManagedUserCreateBasePayload
  ): void {
    this.successToastContext.set({
      fullName: this.buildFullName(payload.prenom, payload.nom),
      email: payload.email.trim(),
    });
  }

  private buildFullName(prenom: string, nom: string): string {
    return [prenom.trim(), nom.trim()].filter(Boolean).join(' ');
  }
}

