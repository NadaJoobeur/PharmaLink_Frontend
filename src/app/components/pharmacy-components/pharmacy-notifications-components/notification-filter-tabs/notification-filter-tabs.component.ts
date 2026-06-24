import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NotificationFilter } from '../../../../../core/pharmacy/notifications/models/pharmacy-notification.model';

interface FilterTab {
  value: NotificationFilter;
  label: string;
}

@Component({
  selector: 'app-notification-filter-tabs',
  standalone: true,
  templateUrl: './notification-filter-tabs.component.html',
  styleUrl: './notification-filter-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationFilterTabsComponent {
  readonly activeFilter = input.required<NotificationFilter>();
  readonly unreadCount = input.required<number>();
  readonly filterChange = output<NotificationFilter>();

  readonly filters: FilterTab[] = [
    { value: 'all', label: 'Toutes' },
    { value: 'reservation', label: 'Reservations' },
    { value: 'approvisionnement', label: 'Approvisionnements' },
    { value: 'stock', label: 'Stock' },
    { value: 'reclamation', label: 'Reclamations' },
  ];

  get unreadTab(): FilterTab {
    return { value: 'unread', label: `Non lues (${this.unreadCount()})` };
  }

  get allTabs(): FilterTab[] {
    return [this.filters[0], this.unreadTab, ...this.filters.slice(1)];
  }

  select(value: NotificationFilter): void {
    this.filterChange.emit(value);
  }
}