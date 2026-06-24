export type AssistantBackendPermission =
  | 'RESERVATIONS'
  | 'STOCK'
  | 'APPROVISIONNEMENTS'
  | 'NOTIFICATIONS'
  | 'RECLAMATIONS';

export interface AssistantCreateRequest {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  permissions: AssistantBackendPermission[];
}
