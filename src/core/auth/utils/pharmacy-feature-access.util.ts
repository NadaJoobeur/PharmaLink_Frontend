import { AssistantPermissionCode, CurrentUser } from '../models/current-user.model';

export function canAccessPharmacyFeature(
  user: Pick<CurrentUser, 'role' | 'permissions'> | null | undefined,
  permission: AssistantPermissionCode
): boolean {
  if (!user) {
    return false;
  }

  if (user.role === 'PHARMACIEN') {
    return true;
  }

  if (user.role !== 'ASSISTANT') {
    return false;
  }

  return user.permissions.includes(permission);
}
