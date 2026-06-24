import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-patient-ordonnance-viewer-modal',
  standalone: true,
  templateUrl: './patient-ordonnance-viewer-modal.component.html',
  styleUrl: './patient-ordonnance-viewer-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientOrdonnanceViewerModalComponent {
  readonly visible = input<boolean>(false);
  readonly imageUrl = input<string | null>(null);
  readonly loading = input<boolean>(false);
  readonly errorMessage = input<string | null>(null);

  readonly closed = output<void>();
}
