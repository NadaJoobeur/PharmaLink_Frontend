export type AssistantBackendPermission =
  | 'RESERVATIONS'
  | 'STOCK'
  | 'NOTIFICATIONS';

export interface AssistantCreateRequest {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  permissions: AssistantBackendPermission[];
}
