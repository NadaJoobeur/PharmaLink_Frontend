import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, ShieldCheck, Stethoscope, User, UserCheck, Users } from 'lucide-angular';
import { AdminUserCreationType, AdminUserCreationTypeOption } from '../../../../../../core/admin/models/admin-user-creation-type.model';

// Affiche les types de creation sous forme de cartes cliquables.
@Component({
  selector: 'app-admin-user-creation-type-picker',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './admin-user-creation-type-picker.component.html',
  styleUrl: './admin-user-creation-type-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUserCreationTypePickerComponent {
  readonly options = input.required<ReadonlyArray<AdminUserCreationTypeOption>>();
  readonly selected = input.required<AdminUserCreationType>();
  readonly selectType = output<AdminUserCreationType>();

  protected readonly icons = {
    ADMIN: ShieldCheck,
    PATIENT: User,
    ASSISTANT: UserCheck,
    NEW_PHARMACY_PHARMACIEN: Users,
    EXISTING_PHARMACY_PHARMACIEN: Stethoscope,
  } as const;

  protected isSelected(value: AdminUserCreationType): boolean {
    return this.selected() === value;
  }

  protected iconFor(value: AdminUserCreationType) {
    return this.icons[value];
  }
}
