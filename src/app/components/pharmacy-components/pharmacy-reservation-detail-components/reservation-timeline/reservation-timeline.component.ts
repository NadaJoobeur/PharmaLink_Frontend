import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TimelineEvent, TimelineEventType } from '../../../../../core/shared/models/timeline-event.model';

@Component({
  selector: 'app-reservation-timeline',
  standalone: true,
  templateUrl: './reservation-timeline.component.html',
  styleUrl: './reservation-timeline.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationTimelineComponent {
  readonly events = input.required<TimelineEvent[]>();

  // Couleurs alignÃ©es sur la palette admin-status-badge pour homogÃ©nÃ©itÃ©.
  getConfig(type: TimelineEventType): { color: string; light: string } {
    const map: Record<TimelineEventType, { color: string; light: string }> = {
      cree:           { color: '#4b5563', light: 'rgba(75,85,99,0.15)'    },  // neutral
      confirme:       { color: '#0f766e', light: 'rgba(15,118,110,0.15)'  },  // teal (status-teal-text)
      confirme_actif: { color: '#1d4ed8', light: 'rgba(29,78,216,0.15)'   },  // blue (status-blue-text)
      en_attente:     { color: '#92400e', light: 'rgba(146,64,14,0.15)'   },  // warning (status-warning-text)
      recupere:       { color: '#0f766e', light: 'rgba(15,118,110,0.15)'  },  // teal
      refuse:         { color: '#b91c1c', light: 'rgba(185,28,28,0.15)'   },  // danger (status-danger-text)
      annule:         { color: '#4b5563', light: 'rgba(75,85,99,0.15)'    },  // neutral
      expire:         { color: '#b91c1c', light: 'rgba(185,28,28,0.15)'   },  // danger
    };
    return map[type];
  }
}
