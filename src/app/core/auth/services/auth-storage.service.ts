import { Injectable } from '@angular/core';
import { CurrentUser } from '../models/current-user.model';

// Centralise le stockage auth et garde la compatibilité avec l'ancien format.
@Injectable({ providedIn: 'root' })
export class AuthStorageService {
  private readonly tokenKey = 'token';
  private readonly currentUserKey = 'currentUser';
  private readonly legacyUserKey = 'user';

  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  removeToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  // Sauvegarde le même utilisateur dans les deux clés pour ne rien casser ailleurs.
  setCurrentUser(user: CurrentUser): void {
    const normalizedUser = this.normalizeUser(user);
    const rawUser = JSON.stringify(normalizedUser);

    localStorage.setItem(this.currentUserKey, rawUser);
    localStorage.setItem(this.legacyUserKey, rawUser);
  }

  // Lit d'abord la nouvelle clé, puis l'ancienne si besoin.
  getCurrentUser(): CurrentUser | null {
    return (
      this.readStoredUser(this.currentUserKey) ??
      this.readStoredUser(this.legacyUserKey)
    );
  }

  removeCurrentUser(): void {
    localStorage.removeItem(this.currentUserKey);
    localStorage.removeItem(this.legacyUserKey);
  }

  clearAuth(): void {
    this.removeToken();
    this.removeCurrentUser();
    localStorage.removeItem('admin');
    localStorage.removeItem('tempToken');
  }

  // Nettoie les données lues avant de les exposer au reste de l'app.
  private readStoredUser(storageKey: string): CurrentUser | null {
    const raw = localStorage.getItem(storageKey);

    if (!raw) {
      return null;
    }

    try {
      return this.normalizeUser(JSON.parse(raw) as Partial<CurrentUser>);
    } catch {
      localStorage.removeItem(storageKey);
      return null;
    }
  }

  // Force une structure stable pour éviter les nav vides à cause d'un champ manquant.
  private normalizeUser(user: Partial<CurrentUser>): CurrentUser {
    return {
      email: user.email ?? '',
      nom: user.nom ?? '',
      prenom: user.prenom ?? '',
      role: (user.role ?? 'PATIENT') as CurrentUser['role'],
      permissions: Array.isArray(user.permissions) ? user.permissions : [],
    };
  }
}
