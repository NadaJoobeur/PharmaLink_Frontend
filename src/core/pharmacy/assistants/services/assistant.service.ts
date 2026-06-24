import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  AssistantBackendPermission,
  AssistantCreateRequest
} from '../models/assistant-create-request.model';
import { AssistantCreateResponse } from '../models/assistant-create-response.model';
import { AssistantMessageResponse } from '../models/assistant-message-response.model';
import { AssistantFormValue } from '../models/assistant-form.model';
import { Assistant, Permission } from '../models/assistant.model';
import { AssistantResponse } from '../models/assistant-response.model';
import { environment } from '../../../../environments/environment';

// Service assistant qui prepare les payloads et adapte les reponses backend vers le modele UI.
@Injectable({ providedIn: 'root' })
export class AssistantService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/pharmacien/assistants`;

  // Charge tous les assistants de la pharmacie, y compris ceux en attente d'activation.
  getAll(): Observable<Assistant[]> {
    return this.http.get<AssistantResponse[]>(this.baseUrl).pipe(
      map((items) => items.map((item) => this.toAssistant(item)))
    );
  }

  // Envoie l'invitation assistant au backend.
  create(payload: AssistantFormValue): Observable<AssistantCreateResponse> {
    return this.http.post<AssistantCreateResponse>(
      this.baseUrl,
      this.toCreateRequest(payload)
    );
  }

  // Met a jour les informations metier d un assistant sans toucher a son email.
  update(assistantId: string, payload: AssistantFormValue): Observable<Assistant> {
    return this.http.put<AssistantResponse>(
      `${this.baseUrl}/${assistantId}`,
      {
        nom: payload.nom.trim(),
        prenom: payload.prenom.trim(),
        telephone: payload.phone.trim(),
        permissions: payload.permissions.map((permission) =>
          this.toBackendPermission(permission)
        ),
        statut:
          payload.isActive == null
            ? null
            : payload.isActive
              ? 'ACTIF'
              : 'SUSPENDED',
      }
    ).pipe(
      map((item) => this.toAssistant(item))
    );
  }

  // Met a jour le statut d'un assistant deja active.
  updateStatus(assistantId: string, isActive: boolean): Observable<Assistant> {
    return this.http.patch<AssistantResponse>(
      `${this.baseUrl}/${assistantId}/status`,
      { statut: isActive ? 'ACTIF' : 'SUSPENDED' }
    ).pipe(
      map((item) => this.toAssistant(item))
    );
  }

  // Supprime un assistant de la pharmacie.
  delete(assistantId: string): Observable<AssistantMessageResponse> {
    return this.http.delete<AssistantMessageResponse>(`${this.baseUrl}/${assistantId}`);
  }

  // Transforme les donnees du formulaire en payload backend.
  private toCreateRequest(payload: AssistantFormValue): AssistantCreateRequest {
    return {
      nom: payload.nom.trim(),
      prenom: payload.prenom.trim(),
      email: payload.email.trim(),
      telephone: payload.phone.trim(),
      permissions: payload.permissions.map((permission) =>
        this.toBackendPermission(permission)
      ),
    };
  }

  // Transforme la reponse backend en modele frontend utilise dans la page.
  private toAssistant(response: AssistantResponse): Assistant {
    return {
      id: String(response.id),
      nom: response.nom,
      prenom: response.prenom,
      email: response.email,
      phone: response.telephone,
      pharmacyId: String(response.pharmacieId),
      permissions: response.permissions.map((permission) =>
        this.toFrontendPermission(permission as AssistantBackendPermission)
      ),
      status: response.displayStatus,
      createdAt: response.dateInscription,
      lastInvitationSentAt: response.dateDernierEnvoiInvitation,
      activatedAt: response.dateActivation,
    };
  }

  // Convertit une permission UI vers la valeur attendue par le backend.
  private toBackendPermission(permission: Permission): AssistantBackendPermission {
    switch (permission) {
      case 'reservations':
        return 'RESERVATIONS';
      case 'stock':
        return 'STOCK';
      case 'approvisionnements':
        return 'APPROVISIONNEMENTS';
      case 'notifications':
        return 'NOTIFICATIONS';
      case 'reclamations':
        return 'RECLAMATIONS';
    }
  }

  // Convertit une permission backend vers la valeur utilisee dans le frontend.
  private toFrontendPermission(permission: AssistantBackendPermission): Permission {
    switch (permission) {
      case 'RESERVATIONS':
        return 'reservations';
      case 'STOCK':
        return 'stock';
      case 'APPROVISIONNEMENTS':
        return 'approvisionnements';
      case 'NOTIFICATIONS':
        return 'notifications';
      case 'RECLAMATIONS':
        return 'reclamations';
    }
  }
}