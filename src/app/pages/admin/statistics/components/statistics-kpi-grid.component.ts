import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ArrowUp, Building2, CalendarClock, LucideAngularModule, Percent, Users } from 'lucide-angular';

import { AdminStats } from '../../../../../core/admin/models/statistics.model';

type StatisticsKpiIconKey = 'calendar' | 'percent' | 'building' | 'users';

interface StatisticsKpiCardViewModel {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly trend: string;
  readonly tone: 'teal' | 'green' | 'blue';
  readonly iconKey: StatisticsKpiIconKey;
}

@Component({
  selector: 'app-statistics-kpi-grid',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './statistics-kpi-grid.component.html',
  styleUrl: './statistics-kpi-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatisticsKpiGridComponent {
  readonly stats = input.required<AdminStats>();

  readonly arrowUpIcon = ArrowUp;
  readonly calendarClockIcon = CalendarClock;
  readonly percentIcon = Percent;
  readonly buildingIcon = Building2;
  readonly usersIcon = Users;

  private readonly numberFormatter = new Intl.NumberFormat('fr-FR');

  readonly cards = computed<ReadonlyArray<StatisticsKpiCardViewModel>>(() => {
    const stats = this.stats();

    return [
      {
        id: 'total-reservations',
        label: 'Total reservations',
        value: this.numberFormatter.format(stats.totalReservations),
        trend: '+12%',
        tone: 'teal',
        iconKey: 'calendar'
      },
      {
        id: 'confirmation-rate',
        label: 'Taux de confirmation',
        value: `${stats.confirmationRate}%`,
        trend: '+3%',
        tone: 'green',
        iconKey: 'percent'
      },
      {
        id: 'active-pharmacies',
        label: 'Pharmacies actives',
        value: this.numberFormatter.format(stats.activePharmacies),
        trend: '+4',
        tone: 'blue',
        iconKey: 'building'
      },
      {
        id: 'total-patients',
        label: 'Patients inscrits',
        value: this.numberFormatter.format(stats.totalPatients),
        trend: '+8',
        tone: 'blue',
        iconKey: 'users'
      }
    ];
  });
}