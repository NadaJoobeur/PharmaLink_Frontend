import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Reservation } from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';

// Type minimal requis par ce composant — compatible pharmacie et admin via $any().
export type InfosPatient = Pick<Reservation, 'nomPatient' | 'telephonePatient' | 'emailPatient'>;

@Component({
  selector: 'app-patient-info-card',
  standalone: true,
  templateUrl: './patient-info-card.component.html',
  styleUrl: './patient-info-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientInfoCardComponent {
  readonly patient = input.required<InfosPatient>();
}
