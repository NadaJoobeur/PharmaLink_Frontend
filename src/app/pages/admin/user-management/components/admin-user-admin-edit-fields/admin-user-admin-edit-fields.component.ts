import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';

@Component({
  selector: 'app-admin-user-admin-edit-fields',
  standalone: true,
  templateUrl: './admin-user-admin-edit-fields.component.html',
  styleUrl: './admin-user-admin-edit-fields.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserAdminEditFieldsComponent {
  readonly user = input.required<AdminUserDetail>();
}
