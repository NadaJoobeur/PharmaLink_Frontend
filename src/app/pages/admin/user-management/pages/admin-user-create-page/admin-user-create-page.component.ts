import { ChangeDetectionStrategy, Component, OnDestroy, inject, signal } from '@angular/core';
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
  AdminCreatePatientPayload,
  AdminCreatePharmacienForExistingPharmacyPayload,
  AdminCreatePharmacienWithNewPharmacyPayload,
} from '../../../../../../core/admin/models/admin-user-create.model';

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
  private switchTimer: number | null = null;

  protected submitBasicForm(
    payload:
      | AdminCreateAdminPayload
      | AdminCreatePatientPayload
      | AdminCreatePharmacienWithNewPharmacyPayload
      | AdminCreatePharmacienForExistingPharmacyPayload
  ): void {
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
    this.facade.createAssistant(payload);
  }

  protected successToastDetails(): ReadonlyArray<string> {
    const success = this.facade.success();

    if (!success) {
      return [];
    }

    const details: string[] = [];

    if (success.generatedPassword) {
      details.push(`Mot de passe genere : ${success.generatedPassword}`);
    }

    details.push(
      success.emailSent
        ? 'Les acces initiaux ont ete envoyes par email.'
        : 'L email automatique n a pas pu etre envoye.'
    );

    if (success.createdByAdmin) {
      details.push('Le compte a ete cree par un administrateur.');
    }

    return details;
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
}
