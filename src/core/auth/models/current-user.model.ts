export type UserRole = 'ADMIN' | 'PATIENT' | 'PHARMACIEN' | 'ASSISTANT';

export type AssistantPermissionCode =
  | 'RESERVATIONS'
  | 'STOCK'
  | 'NOTIFICATIONS'
  | 'RECLAMATIONS'
  | 'APPROVISIONNEMENTS';

// Decrit l utilisateur connecte conserve dans le contexte auth du frontend.
export interface CurrentUser {
  role: UserRole;
  email: string;
  nom: string;
  prenom: string;
  photoPath: string | null;
  permissions: AssistantPermissionCode[];
  pharmacyId: number | null;
  pharmacyName: string | null;
  onboardingRoute?: string | null;
}
