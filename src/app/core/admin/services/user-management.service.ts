import { Injectable, inject } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';

import { UserManagementRepository } from '../repositories/user-management.repository';
import { AppUser } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserManagementService {
  private readonly repository = inject(UserManagementRepository);

  getUsers(): Observable<ReadonlyArray<AppUser>> {
    return this.repository.getUsers().pipe(catchError(() => of([])));
  }

  toggleUserActive(users: ReadonlyArray<AppUser>, id: string): Observable<ReadonlyArray<AppUser>> {
    return this.repository.toggleUserActive(users, id).pipe(catchError(() => of(users)));
  }
}
