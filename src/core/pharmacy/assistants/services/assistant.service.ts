import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  AssistantBackendPermission,
  AssistantCreateRequest
} from '../models/assistant-create-request.model';
import { AssistantCreateResponse } from '../models/assistant-create-response.model';
import { AssistantFormValue } from '../models/assistant-form.model';
import { Assistant, Permission } from '../models/assistant.model';
import { AssistantResponse } from '../models/assistant-response.model';

// Service assistant qui prépare les payloads et adapte les réponses backend vers le modèle UI.
@Injectable({ providedIn: 'root' })
export class AssistantService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/pharmacien/assistants';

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

  // Transforme les données du formulaire en payload backend.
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

  // Transforme la réponse backend en modèle frontend utilisé dans la page.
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
      status: response.statutAssistant,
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
    case 'notifications':
      return 'NOTIFICATIONS';
    case 'reclamations':
      return 'RECLAMATIONS';
  }
}

  // Convertit une permission backend vers la valeur utilisée dans le frontend.
  private toFrontendPermission(permission: AssistantBackendPermission): Permission {
    switch (permission) {
      case 'RESERVATIONS':
        return 'reservations';
      case 'STOCK':
        return 'stock';
      case 'NOTIFICATIONS':
        return 'notifications';
      case 'RECLAMATIONS':
        return 'reclamations';
    }
  }
}
