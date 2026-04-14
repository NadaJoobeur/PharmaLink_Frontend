// Représente le statut technique du compte utilisateur côté backend.
export type AssistantUserStatus = 'ACTIF' | 'INACTIF' | 'SUSPENDED';

// Représente le statut métier de l'assistant dans le flux d'invitation.
export type AssistantInvitationStatus = 'EN_ATTENTE_ACTIVATION' | 'ACTIVE';

// Décrit la réponse backend reçue pour un assistant de pharmacie.
export interface AssistantResponse {
  readonly id: number;
  readonly nom: string;
  readonly prenom: string;
  readonly email: string;
  readonly telephone: string;
  readonly pharmacieId: number;
  readonly statut: AssistantUserStatus;
  readonly statutAssistant: AssistantInvitationStatus;
  readonly permissions: string[];
  readonly dateInscription: string;
  readonly dateDernierEnvoiInvitation: string | null;
  readonly dateActivation: string | null;
}
