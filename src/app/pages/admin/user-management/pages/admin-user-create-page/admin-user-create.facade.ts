import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Observable, finalize } from 'rxjs';

import {
  ADMIN_USER_CREATION_TYPE_OPTIONS,
  AdminUserCreationType,
  getAdminUserCreationTypeOption,
} from '../../../../../../core/admin/models/admin-user-creation-type.model';
import {
  AdminCreateAdminPayload,
  AdminCreateAssistantPayload,
  AdminCreatePatientPayload,
  AdminCreatePharmacienForExistingPharmacyPayload,
  AdminCreatePharmacienWithNewPharmacyPayload,
  AdminUserCreationResponse,
} from '../../../../../../core/admin/models/admin-user-create.model';
import {
  AdminUserPharmacyOption,
} from '../../../../../../core/admin/models/admin-user-pharmacy-option.model';
import { AdminUserRequestResult } from '../../../../../../core/admin/models/admin-user-request-result.model';
import { UserManagementService } from '../../../../../../core/admin/services/user-management.service';

// Porte l etat de la page de creation admin-driven.
@Injectable()
export class AdminUserCreateFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly service = inject(UserManagementService);

  private readonly selectedTypeState = signal<AdminUserCreationType>('ADMIN');
  private readonly savingState = signal(false);
  private readonly loadingAssistantPharmaciesState = signal(false);
  private readonly loadingPharmacienPharmaciesState = signal(false);
  private readonly assistantPharmaciesState = signal<ReadonlyArray<AdminUserPharmacyOption>>([]);
  private readonly pharmacienPharmaciesState = signal<ReadonlyArray<AdminUserPharmacyOption>>([]);
  private readonly errorState = signal<string | null>(null);
  private readonly validationMessagesState = signal<ReadonlyArray<string>>([]);
  private readonly successState = signal<AdminUserCreationResponse | null>(null);

  readonly creationTypeOptions = ADMIN_USER_CREATION_TYPE_OPTIONS;
  readonly selectedType = computed(() => this.selectedTypeState());
  readonly selectedOption = computed(() =>
    getAdminUserCreationTypeOption(this.selectedTypeState())
  );
  readonly isSaving = computed(() => this.savingState());
  readonly isLoadingAssistantPharmacies = computed(() =>
    this.loadingAssistantPharmaciesState()
  );
  readonly isLoadingPharmacienPharmacies = computed(() =>
    this.loadingPharmacienPharmaciesState()
  );
  readonly assistantPharmacies = computed(() => this.assistantPharmaciesState());
  readonly pharmacienPharmacies = computed(() => this.pharmacienPharmaciesState());
  readonly error = computed(() => this.errorState());
  readonly validationMessages = computed(() => this.validationMessagesState());
  readonly success = computed(() => this.successState());

  constructor() {
    this.loadAssistantPharmacies();
    this.loadPharmacienPharmacies();
  }

  setType(type: AdminUserCreationType): void {
    this.selectedTypeState.set(type);
    this.clearFeedback();
  }

  createAdmin(payload: AdminCreateAdminPayload): void {
    this.runCreation(
      this.service.createAdmin(payload),
      'Impossible de creer cet administrateur.'
    );
  }

  createPatient(payload: AdminCreatePatientPayload): void {
    this.runCreation(
      this.service.createPatient(payload),
      'Impossible de creer ce patient.'
    );
  }

  createAssistant(payload: AdminCreateAssistantPayload): void {
    this.runCreation(
      this.service.createAssistant(payload),
      'Impossible de creer cet assistant.'
    );
  }

  createPharmacienWithNewPharmacy(
    payload: AdminCreatePharmacienWithNewPharmacyPayload
  ): void {
    this.runCreation(
      this.service.createPharmacienWithNewPharmacy(payload),
      'Impossible de creer cette pharmacie et son pharmacien.'
    );
  }

  createPharmacienForExistingPharmacy(
    payload: AdminCreatePharmacienForExistingPharmacyPayload
  ): void {
    this.runCreation(
      this.service.createPharmacienForExistingPharmacy(payload),
      'Impossible d affecter ce pharmacien a la pharmacie.'
    );
  }

  clearFeedback(): void {
    this.errorState.set(null);
    this.validationMessagesState.set([]);
    this.successState.set(null);
  }

  goBack(): void {
    this.router.navigate(['/admin/users']);
  }

  private loadAssistantPharmacies(): void {
    this.loadingAssistantPharmaciesState.set(true);

    this.service
      .getEligiblePharmacyOptions('ASSISTANT')
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loadingAssistantPharmaciesState.set(false))
      )
      .subscribe((pharmacies) => {
        this.assistantPharmaciesState.set(pharmacies);
      });
  }

  private loadPharmacienPharmacies(): void {
    this.loadingPharmacienPharmaciesState.set(true);

    this.service
      .getEligiblePharmacyOptions('PHARMACIEN_EXISTING')
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loadingPharmacienPharmaciesState.set(false))
      )
      .subscribe((pharmacies) => {
        this.pharmacienPharmaciesState.set(pharmacies);
      });
  }

  private runCreation(
    request$: Observable<AdminUserRequestResult<AdminUserCreationResponse>>,
    fallbackMessage: string
  ): void {
    this.savingState.set(true);
    this.errorState.set(null);
    this.validationMessagesState.set([]);
    this.successState.set(null);

    request$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.savingState.set(false);

        if (!result.data) {
          this.errorState.set(result.error ?? fallbackMessage);
          this.validationMessagesState.set(
            this.toValidationMessages(result.details)
          );
          return;
        }

        this.successState.set(result.data);
      });
  }

  private toValidationMessages(
    details: Readonly<Record<string, string>> | null
  ): ReadonlyArray<string> {
    if (!details) {
      return [];
    }

    return Object.entries(details).map(
      ([field, message]) => `${this.toFieldLabel(field)} : ${message}`
    );
  }

  private toFieldLabel(field: string): string {
    switch (field) {
      case 'prenom':
        return 'Prenom';
      case 'nom':
        return 'Nom';
      case 'email':
        return 'Email';
      case 'telephone':
        return 'Téléphone';
      case 'password':
        return 'Mot de passe';
      case 'passwordMode':
        return 'Mode de mot de passe';
      case 'pharmacyName':
        return 'Nom de la pharmacie';
      case 'pharmacieId':
        return 'Pharmacie';
      case 'permissions':
        return 'Permissions';
      default:
        return field;
    }
  }
    clearSuccess(): void {
    this.successState.set(null);
  }

}

