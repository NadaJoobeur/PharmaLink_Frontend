import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule, User } from 'lucide-angular';

type LucideIcon = typeof User;

@Component({
  selector: 'app-edit-personal-info-section-header',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './edit-personal-info-section-header.component.html',
  styleUrl: './edit-personal-info-section-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditPersonalInfoSectionHeaderComponent {
  readonly icon = input.required<LucideIcon>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}

