import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-ordonnance-preview-card',
  standalone: true,
  templateUrl: './ordonnance-preview-card.component.html',
  styleUrl: './ordonnance-preview-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdonnancePreviewCardComponent {
  readonly ordonnanceUrl = input<string | null>(null);
}

