import { Injectable, signal } from '@angular/core';
import { CurrentUser } from '../models/current-user.model';

// Centralise le stockage auth et expose l utilisateur courant de maniere reactive.
@Injectable({ providedIn: 'root' })
export class AuthStorageService {
  private readonly tokenKey = 'token';
  private readonly currentUserKey = 'currentUser';
  private readonly legacyUserKey = 'user';

  private readonly currentUserState = signal<CurrentUser | null>(
    this.readStoredUser(this.currentUserKey) ??
      this.readStoredUser(this.legacyUserKey)
  );

  readonly currentUser = this.currentUserState.asReadonly();

  // Sauvegarde le token JWT en local.
  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  // Retourne le token JWT stocke.
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  // Supprime le token JWT du stockage.
  removeToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  // Sauvegarde le meme utilisateur dans le storage et le signal courant.
  setCurrentUser(user: CurrentUser): void {
    const normalizedUser = this.normalizeUser(user);
    const rawUser = JSON.stringify(normalizedUser);

    localStorage.setItem(this.currentUserKey, rawUser);
    localStorage.setItem(this.legacyUserKey, rawUser);
    this.currentUserState.set(normalizedUser);
  }

  // Retourne l utilisateur courant depuis le signal interne.
  getCurrentUser(): CurrentUser | null {
    return this.currentUserState();
  }

  // Supprime l utilisateur stocke.
  removeCurrentUser(): void {
    localStorage.removeItem(this.currentUserKey);
    localStorage.removeItem(this.legacyUserKey);
    this.currentUserState.set(null);
  }

  // Vide toutes les donnees d authentification.
  clearAuth(): void {
    this.removeToken();
    this.removeCurrentUser();
    localStorage.removeItem('admin');
    localStorage.removeItem('tempToken');
  }

  // Lit puis normalise l utilisateur stocke en local.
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

  // Force une structure stable pour le shell et le topbar.
  private normalizeUser(user: Partial<CurrentUser>): CurrentUser {
    return {
      email: user.email ?? '',
      nom: user.nom ?? '',
      prenom: user.prenom ?? '',
      role: (user.role ?? 'PATIENT') as CurrentUser['role'],
      photoPath:
        typeof user.photoPath === 'string' && user.photoPath.trim().length > 0
          ? user.photoPath
          : null,
      permissions: Array.isArray(user.permissions) ? user.permissions : [],
      pharmacyId: typeof user.pharmacyId === 'number' ? user.pharmacyId : null,
      pharmacyName:
        typeof user.pharmacyName === 'string' &&
        user.pharmacyName.trim().length > 0
          ? user.pharmacyName
          : null,
      onboardingRoute:
        typeof user.onboardingRoute === 'string' &&
        user.onboardingRoute.trim().length > 0
          ? user.onboardingRoute
          : null,
    };
  }
}
