import { Pipe, PipeTransform } from '@angular/core';

import { USER_ROLE_LABELS } from '../../../core/admin/constants/admin-status.constants';
import { UserRole } from '../../../core/admin/models/user.model';

@Pipe({
  name: 'userRoleLabel',
  standalone: true,
  pure: true
})
export class UserRoleLabelPipe implements PipeTransform {
  transform(value: UserRole): string {
    return USER_ROLE_LABELS[value];
  }
}