// Represente le statut technique du compte utilisateur cote backend.
export type AssistantUserStatus = 'ACTIF' | 'INACTIF' | 'SUSPENDED';

// Represente le statut metier de l'assistant dans le flux d'invitation.
export type AssistantInvitationStatus = 'EN_ATTENTE_ACTIVATION' | 'ACTIVE';

// Represente le statut metier expose au frontend.
export type AssistantDisplayStatus = 'ACTIF' | 'SUSPENDU' | 'EN_ATTENTE_ACTIVATION';

// Decrit la reponse backend recue pour un assistant de pharmacie.
export interface AssistantResponse {
  readonly id: number;
  readonly nom: string;
  readonly prenom: string;
  readonly email: string;
  readonly telephone: string;
  readonly pharmacieId: number;
  readonly statut: AssistantUserStatus;
  readonly displayStatus: AssistantDisplayStatus;
  readonly statutAssistant: AssistantInvitationStatus;
  readonly permissions: string[];
  readonly dateInscription: string;
  readonly dateDernierEnvoiInvitation: string | null;
  readonly dateActivation: string | null;
}
