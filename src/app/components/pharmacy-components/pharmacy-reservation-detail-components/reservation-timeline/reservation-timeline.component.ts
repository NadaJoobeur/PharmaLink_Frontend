import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TimelineEvent, TimelineEventType } from '../../../../../models/timeline-event.model';

@Component({
  selector: 'app-reservation-timeline',
  standalone: true,
  templateUrl: './reservation-timeline.component.html',
  styleUrl: './reservation-timeline.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationTimelineComponent {
  readonly events = input.required<TimelineEvent[]>();

  // Retourne la couleur principale et la couleur claire (fond du pulse) selon le type.
  getConfig(type: TimelineEventType): { color: string; light: string } {
    const map: Record<TimelineEventType, { color: string; light: string }> = {
      cree:           { color: '#6B7280', light: 'rgba(107,114,128,0.18)' },
      confirme:       { color: '#16A34A', light: 'rgba(22,163,74,0.18)'   },
      confirme_actif: { color: '#2563EB', light: 'rgba(37,99,235,0.18)'   },
      en_attente:     { color: '#D97706', light: 'rgba(217,119,6,0.18)'   },
      recupere:       { color: '#0F766E', light: 'rgba(15,118,110,0.18)'  },
      refuse:         { color: '#DC2626', light: 'rgba(220,38,38,0.18)'   },
      annule:         { color: '#9CA3AF', light: 'rgba(156,163,175,0.18)' },
      expire:         { color: '#EA580C', light: 'rgba(234,88,12,0.18)'   },
    };
    return map[type];
  }
}