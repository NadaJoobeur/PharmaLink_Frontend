import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AssistantPermissionCode } from '../models/current-user.model';
import { AuthStorageService } from '../services/auth-storage.service';
import { canAccessPharmacyFeature } from '../utils/pharmacy-feature-access.util';

export function pharmacyFeatureGuard(
  permission: AssistantPermissionCode
): CanActivateFn {
  return () => {
    const router = inject(Router);
    const authStorage = inject(AuthStorageService);
    const currentUser = authStorage.getCurrentUser();

    if (canAccessPharmacyFeature(currentUser, permission)) {
      return true;
    }

    return router.createUrlTree(['/pharmacy/dashboard']);
  };
}
