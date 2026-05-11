import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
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
import { AdminUsersListQuery } from '../models/admin-users-list-query.model';
import { AdminUsersListResponse } from '../models/admin-users-list-response.model';
import { AdminUserUpdatePayload } from '../models/admin-user-update.model';
import {
  AdminRoleChangePayload,
  AdminRoleChangeResponse,
} from '../models/admin-role-change.model';

// Parle directement avec l API admin des utilisateurs.
@Injectable({ providedIn: 'root' })
export class UserManagementRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/admin/users`;

  getUsers(query: AdminUsersListQuery): Observable<AdminUsersListResponse> {
    let params = new HttpParams();

    if (query.search.trim()) {
      params = params.set('search', query.search.trim());
    }

    if (query.role) {
      params = params.set('role', query.role);
    }

    return this.http.get<AdminUsersListResponse>(this.baseUrl, { params });
  }

  getEligiblePharmacyOptions(
    flow: AdminUserPharmacySelectionFlow
  ): Observable<ReadonlyArray<AdminUserPharmacyOption>> {
    const params = new HttpParams().set('flow', flow);
    return this.http.get<ReadonlyArray<AdminUserPharmacyOption>>(
      `${this.baseUrl}/pharmacy-options`,
      { params }
    );
  }

  getUserDetail(userId: number): Observable<AdminUserDetail> {
    return this.http.get<AdminUserDetail>(`${this.baseUrl}/${userId}`);
  }

  getUserPhoto(userId: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${userId}/photo`, {
      responseType: 'blob',
    });
  }

  updateUser(
    userId: number,
    payload: AdminUserUpdatePayload
  ): Observable<AdminUserDetail> {
    return this.http.put<AdminUserDetail>(`${this.baseUrl}/${userId}`, payload);
  }

  deleteUser(userId: number): Observable<AdminMessageResponse> {
    return this.http.delete<AdminMessageResponse>(`${this.baseUrl}/${userId}`);
  }

  createAdmin(
    payload: AdminCreateAdminPayload
  ): Observable<AdminUserCreationResponse> {
    return this.http.post<AdminUserCreationResponse>(
      `${this.baseUrl}/admins`,
      payload
    );
  }

  createPatient(
    payload: AdminCreatePatientPayload
  ): Observable<AdminUserCreationResponse> {
    return this.http.post<AdminUserCreationResponse>(
      `${this.baseUrl}/patients`,
      payload
    );
  }

  createAssistant(
    payload: AdminCreateAssistantPayload
  ): Observable<AdminUserCreationResponse> {
    return this.http.post<AdminUserCreationResponse>(
      `${this.baseUrl}/assistants`,
      payload
    );
  }

  createPharmacienWithNewPharmacy(
    payload: AdminCreatePharmacienWithNewPharmacyPayload
  ): Observable<AdminUserCreationResponse> {
    return this.http.post<AdminUserCreationResponse>(
      `${this.baseUrl}/pharmaciens/new-pharmacy`,
      payload
    );
  }

  createPharmacienForExistingPharmacy(
    payload: AdminCreatePharmacienForExistingPharmacyPayload
  ): Observable<AdminUserCreationResponse> {
    return this.http.post<AdminUserCreationResponse>(
      `${this.baseUrl}/pharmacies/${payload.pharmacieId}/pharmaciens`,
      {
        prenom: payload.prenom,
        nom: payload.nom,
        email: payload.email,
        telephone: payload.telephone,
        passwordMode: payload.passwordMode,
        password: payload.password ?? null,
      }
    );
  }

  // Envoie un changement de role (definitif ou temporaire) pour un utilisateur.
  changeUserRole(
    userId: number,
    payload: AdminRoleChangePayload
  ): Observable<AdminRoleChangeResponse> {
    return this.http.patch<AdminRoleChangeResponse>(
      `${this.baseUrl}/${userId}/role`,
      payload
    );
  }
}
