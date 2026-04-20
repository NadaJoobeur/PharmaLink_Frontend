import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

export type SettingsSectionIcon =
  | 'building'
  | 'phone'
  | 'map-pin'
  | 'clock'
  | 'file-text';

@Component({
  selector: 'app-settings-section-card',
  standalone: true,
  templateUrl: './settings-section-card.component.html',
  styleUrl: './settings-section-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsSectionCardComponent {
  readonly title = input.required<string>();
  readonly icon = input<SettingsSectionIcon>('building');
}
