import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule, User } from 'lucide-angular';

type LucideIcon = typeof User;

@Component({
  selector: 'app-edit-personal-info-section-header',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="edit-personal-info-section-header">
      <div class="edit-personal-info-section-header__icon-wrap">
        <lucide-icon [img]="icon()" [size]="15" />
      </div>
      <div>
        <p class="edit-personal-info-section-header__title">{{ title() }}</p>
        <p class="edit-personal-info-section-header__description">{{ description() }}</p>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .edit-personal-info-section-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
      }

      .edit-personal-info-section-header__icon-wrap {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        background: rgba(14, 165, 164, 0.1);
        color: #0ea5a4;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .edit-personal-info-section-header__title {
        margin: 0;
        color: #111827;
        font-size: 13px;
      }

      .edit-personal-info-section-header__description {
        margin: 0;
        color: #9ca3af;
        font-size: 11px;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditPersonalInfoSectionHeaderComponent {
  readonly icon = input.required<LucideIcon>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
