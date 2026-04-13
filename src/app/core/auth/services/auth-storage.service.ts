import { Injectable } from '@angular/core';
import { CurrentUser } from '../models/current-user.model';

// Centralise la lecture/écriture des infos d'auth dans le navigateur.
@Injectable({ providedIn: 'root' })
export class AuthStorageService {
  private readonly tokenKey = 'token';
  private readonly currentUserKey = 'currentUser';

  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  removeToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  setCurrentUser(user: CurrentUser): void {
    localStorage.setItem(this.currentUserKey, JSON.stringify(user));
  }

  getCurrentUser(): CurrentUser | null {
    const raw = localStorage.getItem(this.currentUserKey);

    if (!raw) return null;

    try {
      return JSON.parse(raw) as CurrentUser;
    } catch {
      localStorage.removeItem(this.currentUserKey);
      return null;
    }
  }

  removeCurrentUser(): void {
    localStorage.removeItem(this.currentUserKey);
  }

  clearAuth(): void {
    this.removeToken();
    this.removeCurrentUser();
    localStorage.removeItem('admin');
    localStorage.removeItem('tempToken');
  }
}
