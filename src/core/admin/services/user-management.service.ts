import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';

import {
  AdminCreateAdminPayload,
  AdminCreateAssistantPayload,
  AdminCreatePatientPayload,
  AdminCreatePharmacienForExistingPharmacyPayload,
  AdminCreatePharmacienWithNewPharmacyPayload,
  AdminUserCreationResponse,
} from '../models/admin-user-create.model';
import { AdminUserDetail } from '../models/admin-user-detail.model';
import {
  AdminUserPharmacyOption,
  AdminUserPharmacySelectionFlow,
} from '../models/admin-user-pharmacy-option.model';
import { AdminMessageResponse } from '../models/admin-message-response.model';
import { AdminUserRequestResult } from '../models/admin-user-request-result.model';
import { AdminUsersListQuery } from '../models/admin-users-list-query.model';
import { AdminUsersListResponse } from '../models/admin-users-list-response.model';
import { AdminUserUpdatePayload } from '../models/admin-user-update.model';
import {
  AdminRoleChangePayload,
  AdminRoleChangeResponse,
} from '../models/admin-role-change.model';
import { UserManagementRepository } from '../repositories/user-management.repository';

// Orchestre les appels backend de lecture et creation pour la gestion admin des utilisateurs.
@Injectable({ providedIn: 'root' })
export class UserManagementService {
  private readonly repository = inject(UserManagementRepository);

  getUsers(query: AdminUsersListQuery): Observable<AdminUsersListResponse> {
    return this.repository.getUsers(query).pipe(
      catchError(() =>
        of({
          users: [],
          stats: {
            total: 0,
            admins: 0,
            patients: 0,
            pharmaciens: 0,
            assistants: 0,
            actifs: 0,
            inactifs: 0,
            suspended: 0,
          },
        })
      )
    );
  }

  getEligiblePharmacyOptions(
    flow: AdminUserPharmacySelectionFlow
  ): Observable<ReadonlyArray<AdminUserPharmacyOption>> {
    return this.repository.getEligiblePharmacyOptions(flow).pipe(
      catchError(() => of([]))
    );
  }

  getUserDetail(
    userId: number
  ): Observable<AdminUserRequestResult<AdminUserDetail>> {
    return this.repository.getUserDetail(userId).pipe(
      map((user) => ({ data: user, error: null, details: null })),
      catchError((error: HttpErrorResponse) =>
        of(this.toFailureResult<AdminUserDetail>(error, 'Impossible de charger cet utilisateur.'))
      )
    );
  }

  getUserPhotoUrl(userId: number): Observable<string> {
    return this.repository.getUserPhoto(userId).pipe(
      map((blob) => URL.createObjectURL(blob))
    );
  }

  updateUser(
    userId: number,
    payload: AdminUserUpdatePayload
  ): Observable<AdminUserRequestResult<AdminUserDetail>> {
    return this.repository.updateUser(userId, payload).pipe(
      map((user) => ({ data: user, error: null, details: null })),
      catchError((error: HttpErrorResponse) =>
        of(this.toFailureResult<AdminUserDetail>(error, 'Impossible de mettre a jour cet utilisateur.'))
      )
    );
  }

  deleteUser(
    userId: number
  ): Observable<AdminUserRequestResult<AdminMessageResponse>> {
    return this.repository.deleteUser(userId).pipe(
      map((response) => ({ data: response, error: null, details: null })),
      catchError((error: HttpErrorResponse) =>
        of(this.toFailureResult<AdminMessageResponse>(error, 'Impossible de supprimer cet utilisateur.'))
      )
    );
  }

  createAdmin(
    payload: AdminCreateAdminPayload
  ): Observable<AdminUserRequestResult<AdminUserCreationResponse>> {
    return this.handleCreation(
      this.repository.createAdmin(payload),
      'Impossible de creer cet administrateur.'
    );
  }

  createPatient(
    payload: AdminCreatePatientPayload
  ): Observable<AdminUserRequestResult<AdminUserCreationResponse>> {
    return this.handleCreation(
      this.repository.createPatient(payload),
      'Impossible de creer ce patient.'
    );
  }

  createAssistant(
    payload: AdminCreateAssistantPayload
  ): Observable<AdminUserRequestResult<AdminUserCreationResponse>> {
    return this.handleCreation(
      this.repository.createAssistant(payload),
      'Impossible de creer cet assistant.'
    );
  }

  createPharmacienWithNewPharmacy(
    payload: AdminCreatePharmacienWithNewPharmacyPayload
  ): Observable<AdminUserRequestResult<AdminUserCreationResponse>> {
    return this.handleCreation(
      this.repository.createPharmacienWithNewPharmacy(payload),
      'Impossible de creer cette pharmacie et son pharmacien.'
    );
  }

  createPharmacienForExistingPharmacy(
    payload: AdminCreatePharmacienForExistingPharmacyPayload
  ): Observable<AdminUserRequestResult<AdminUserCreationResponse>> {
    return this.handleCreation(
      this.repository.createPharmacienForExistingPharmacy(payload),
      'Impossible d affecter ce pharmacien a la pharmacie.'
    );
  }

  // Delegue le changement de role au repository.
  changeUserRole(
    userId: number,
    payload: AdminRoleChangePayload
  ): Observable<AdminUserRequestResult<AdminRoleChangeResponse>> {
    return this.repository.changeUserRole(userId, payload).pipe(
      map((response) => ({ data: response, error: null, details: null })),
      catchError((error: HttpErrorResponse) =>
        of(this.toFailureResult<AdminRoleChangeResponse>(error, 'Impossible de changer le role de cet utilisateur.'))
      )
    );
  }

  private handleCreation(
    request$: Observable<AdminUserCreationResponse>,
    fallbackMessage: string
  ): Observable<AdminUserRequestResult<AdminUserCreationResponse>> {
    return request$.pipe(
      map((response) => ({ data: response, error: null, details: null })),
      catchError((error: HttpErrorResponse) =>
        of(this.toFailureResult<AdminUserCreationResponse>(error, fallbackMessage))
      )
    );
  }

  private toFailureResult<T>(
    error: HttpErrorResponse,
    fallbackMessage: string
  ): AdminUserRequestResult<T> {
    const details = this.toErrorDetails(error);

    return {
      data: null,
      error: this.toErrorMessage(error, fallbackMessage, details),
      details,
    };
  }

  private toErrorMessage(
    error: HttpErrorResponse,
    fallbackMessage: string,
    details: Readonly<Record<string, string>> | null
  ): string {
    if (error.status === 0) {
      return 'Impossible de joindre le serveur.';
    }

    if (details && Object.keys(details).length > 0) {
      return 'Certains champs doivent etre corriges.';
    }

    const backendError = error.error as
      | { message?: string }
      | string
      | null;

    if (typeof backendError === 'string' && backendError.trim().length > 0) {
      return backendError;
    }

    if (
      backendError &&
      typeof backendError === 'object' &&
      backendError.message?.trim()
    ) {
      return backendError.message;
    }

    return fallbackMessage;
  }

  private toErrorDetails(
    error: HttpErrorResponse
  ): Readonly<Record<string, string>> | null {
    const backendError = error.error as
      | { details?: Record<string, unknown> }
      | string
      | null;

    if (!backendError || typeof backendError !== 'object' || !backendError.details) {
      return null;
    }

    const entries = Object.entries(backendError.details).filter(
      ([, value]) => typeof value === 'string' && value.trim().length > 0
    ) as Array<[string, string]>;

    if (!entries.length) {
      return null;
    }

    return Object.fromEntries(entries);
  }
}
