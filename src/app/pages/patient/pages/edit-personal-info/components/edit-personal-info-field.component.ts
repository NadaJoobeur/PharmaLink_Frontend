import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-edit-personal-info-field',
  standalone: true,
  template: `
    <div class="edit-personal-info-field">
      <label>{{ label() }}</label>
      <ng-content />
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .edit-personal-info-field {
        display: block;
      }

      label {
        display: block;
        margin-bottom: 6px;
        color: #374151;
        font-size: 12px;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditPersonalInfoFieldComponent {
  readonly label = input.required<string>();
}
