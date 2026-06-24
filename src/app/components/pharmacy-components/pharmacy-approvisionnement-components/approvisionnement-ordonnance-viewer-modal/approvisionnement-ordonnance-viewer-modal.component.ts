import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-approvisionnement-ordonnance-viewer-modal',
  standalone: true,
  templateUrl: './approvisionnement-ordonnance-viewer-modal.component.html',
  styleUrl: './approvisionnement-ordonnance-viewer-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovisionnementOrdonnanceViewerModalComponent {
  readonly visible = input<boolean>(false);
  readonly imageUrl = input<string | null>(null);
  readonly loading = input<boolean>(false);
  readonly errorMessage = input<string | null>(null);

  readonly closed = output<void>();
}
