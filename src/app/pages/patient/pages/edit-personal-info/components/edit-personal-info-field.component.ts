import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-edit-personal-info-field',
  standalone: true,
  templateUrl: './edit-personal-info-field.component.html',
  styleUrl: './edit-personal-info-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditPersonalInfoFieldComponent {
  readonly label = input.required<string>();
}

