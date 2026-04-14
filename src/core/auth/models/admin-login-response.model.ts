// admin-login-response.model.ts
export interface AdminLoginResponse {
  token: string;
  email: string;
  nom: string;
  prenom: string;
  role: string;
}

