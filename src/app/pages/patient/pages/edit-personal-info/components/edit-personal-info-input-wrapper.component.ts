import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule, User } from 'lucide-angular';

type LucideIcon = typeof User;

@Component({
  selector: 'app-edit-personal-info-input-wrapper',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './edit-personal-info-input-wrapper.component.html',
  styleUrl: './edit-personal-info-input-wrapper.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditPersonalInfoInputWrapperComponent {
  readonly icon = input.required<LucideIcon>();
  readonly borderColor = input<string | null>(null);
}

