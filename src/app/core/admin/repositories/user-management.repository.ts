import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { USER_DATA } from '../data/admin-mock.data';
import { AppUser, CreateUserPayload, UpdateUserPayload } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserManagementRepository {
  getUsers(): Observable<ReadonlyArray<AppUser>> {
    return of(USER_DATA);
  }

  createUser(users: ReadonlyArray<AppUser>, payload: CreateUserPayload): Observable<ReadonlyArray<AppUser>> {
    const newUser: AppUser = {
      id: `u-${Date.now()}`,
      prenom: payload.prenom,
      nom: payload.nom,
      email: payload.email,
      role: payload.role,
      createdAt: new Date().toISOString().slice(0, 10),
      isActive: true
    };

    return of([...users, newUser]);
  }

  updateUser(users: ReadonlyArray<AppUser>, id: string, payload: UpdateUserPayload): Observable<ReadonlyArray<AppUser>> {
    return of(
      users.map((user) =>
        user.id === id
          ? {
              ...user,
              prenom: payload.prenom,
              nom: payload.nom,
              email: payload.email,
              role: payload.role
            }
          : user
      )
    );
  }

  deleteUser(users: ReadonlyArray<AppUser>, id: string): Observable<ReadonlyArray<AppUser>> {
    return of(users.filter((user) => user.id !== id));
  }

  toggleUserActive(users: ReadonlyArray<AppUser>, id: string): Observable<ReadonlyArray<AppUser>> {
    return of(users.map((user) => (user.id === id ? { ...user, isActive: !user.isActive } : user)));
  }
}
