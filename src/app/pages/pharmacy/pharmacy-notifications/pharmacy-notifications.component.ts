import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { NotificationsFacade } from './notifications.facade';
import { NotificationFilterTabsComponent } from '../../../components/pharmacy-components/pharmacy-notifications-components/notification-filter-tabs/notification-filter-tabs.component';
import { NotificationListItemComponent } from '../../../components/pharmacy-components/pharmacy-notifications-components/notification-list-item/notification-list-item.component';
import { NotificationDetailModalComponent } from '../../../components/pharmacy-components/pharmacy-notifications-components/notification-detail-modal/notification-detail-modal.component';
// Import depuis core — jamais depuis src/models/.
import { Notification } from '../../../../core/pharmacy/notifications/models/pharmacy-notification.model';
import { PageTitleService } from '../../../../services/page-title.service';

@Component({
  selector: 'app-pharmacy-notifications',
  standalone: true,
  imports: [
    NotificationFilterTabsComponent,
    NotificationListItemComponent,
    NotificationDetailModalComponent,
  ],
  templateUrl: './pharmacy-notifications.component.html',
  styleUrl: './pharmacy-notifications.component.scss',
  providers: [NotificationsFacade],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyNotificationsComponent implements OnInit {
  // Facade injectée en provider local — pas de singleton global.
  readonly facade = inject(NotificationsFacade);
  private readonly titleService = inject(PageTitleService);

  // Initialise le titre de la page et déclenche le chargement des notifications.
  ngOnInit(): void {
    this.titleService.set('Notifications');
    this.facade.loadAll();
  }

  // Délègue l'ouverture du détail à la facade.
  onOpen(notif: Notification): void {
    this.facade.openDetail(notif);
  }

  // Délègue la suppression à la facade.
  onDelete(id: string): void {
    this.facade.delete(id);
  }
}