import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Reservation } from '../../../../../models/reservation.model';

@Component({
  selector: 'app-patient-info-card',
  standalone: true,
  templateUrl: './patient-info-card.component.html',
  styleUrl: './patient-info-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientInfoCardComponent {
  readonly patient = input.required<Pick<Reservation, 'patientName' | 'patientPhone' | 'patientEmail'>>();
}

