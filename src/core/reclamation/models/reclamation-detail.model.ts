// Modèle UI d'une réclamation chargée depuis GET /api/reclamations/{id}.
export interface ReclamationDetail {
  readonly id:              string;
  readonly claimType:       string;       // valeur API (ex. "reservation_suivi")
  readonly customClaimType: string | null; // renseigné uniquement pour le type "autre"
  readonly message:         string;       // description saisie par l'expéditeur
  readonly status:          string;       // "nouvelle" | "en_cours" | "traitee"
  readonly response:        string | null; // réponse admin — null si pas encore traitée
  readonly respondedAt:     string | null; // ISO — null si pas encore traitée
  readonly createdAt:       string;       // ISO
}

// Forme brute retournée par l'API.
export interface ReclamationApiResponse {
  id:              number;
  claimType:       string;
  customClaimType: string | null;
  message:         string;
  status:          string;
  response:        string | null;
  respondedAt:     string | null;
  createdAt:       string;
}
