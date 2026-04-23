export type AssistantBackendPermission =
  | 'RESERVATIONS'
  | 'STOCK'
  | 'NOTIFICATIONS'
  | 'RECLAMATIONS';

export interface AssistantCreateRequest {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  permissions: AssistantBackendPermission[];
}
