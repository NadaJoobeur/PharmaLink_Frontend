import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { USER_DATA } from '../data/admin-mock.data';
import { AppUser } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserManagementRepository {
  getUsers(): Observable<ReadonlyArray<AppUser>> {
    return of(USER_DATA);
  }

  toggleUserActive(users: ReadonlyArray<AppUser>, id: string): Observable<ReadonlyArray<AppUser>> {
    return of(users.map((user) => (user.id === id ? { ...user, isActive: !user.isActive } : user)));
  }
}
