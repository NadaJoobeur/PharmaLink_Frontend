import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TimelineEvent } from '../../../../../models/timeline-event.model';

@Component({
  selector: 'app-reservation-timeline',
  standalone: true,
  templateUrl: './reservation-timeline.component.html',
  styleUrl: './reservation-timeline.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationTimelineComponent {
  readonly events = input.required<TimelineEvent[]>();
}