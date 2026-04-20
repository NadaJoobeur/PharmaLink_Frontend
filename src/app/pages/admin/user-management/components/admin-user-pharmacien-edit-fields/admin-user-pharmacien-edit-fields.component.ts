import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';

@Component({
  selector: 'app-admin-user-pharmacien-edit-fields',
  standalone: true,
  templateUrl: './admin-user-pharmacien-edit-fields.component.html',
  styleUrl: './admin-user-pharmacien-edit-fields.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserPharmacienEditFieldsComponent {
  readonly user = input.required<AdminUserDetail>();
}
