import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';

@Component({
  selector: 'app-admin-user-assistant-edit-fields',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './admin-user-assistant-edit-fields.component.html',
  styleUrl: './admin-user-assistant-edit-fields.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserAssistantEditFieldsComponent {
  readonly form = input.required<FormGroup>();
  readonly user = input.required<AdminUserDetail>();
}
