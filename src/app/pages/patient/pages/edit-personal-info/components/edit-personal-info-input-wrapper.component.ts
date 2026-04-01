import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule, User } from 'lucide-angular';

type LucideIcon = typeof User;

@Component({
  selector: 'app-edit-personal-info-input-wrapper',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="edit-personal-info-input-wrapper" [style.border-color]="borderColor() ?? '#E5E7EB'">
      <lucide-icon [img]="icon()" [size]="15" />
      <ng-content />
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .edit-personal-info-input-wrapper {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 12px;
        background: #f9fafb;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        transition: background-color 0.2s ease;
      }

      .edit-personal-info-input-wrapper:focus-within {
        background: #ffffff;
      }

      .edit-personal-info-input-wrapper lucide-icon {
        color: #6b7280;
        flex-shrink: 0;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditPersonalInfoInputWrapperComponent {
  readonly icon = input.required<LucideIcon>();
  readonly borderColor = input<string | null>(null);
}
