import { ChangeDetectionStrategy, Component, OnInit, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';

import { NotificationsFacade } from './notifications.facade';
import { NotificationFilterTabsComponent } from '../../../components/pharmacy-components/pharmacy-notifications-components/notification-filter-tabs/notification-filter-tabs.component';
import { NotificationListItemComponent } from '../../../components/pharmacy-components/pharmacy-notifications-components/notification-list-item/notification-list-item.component';
import { NotificationDetailModalComponent } from '../../../components/pharmacy-components/pharmacy-notifications-components/notification-detail-modal/notification-detail-modal.component';
import { Notification } from '../../../../core/pharmacy/notifications/models/pharmacy-notification.model';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';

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
  readonly facade = inject(NotificationsFacade);
  private readonly titleService = inject(PageTitleService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly routeNotificationId = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('notificationId'))),
    { initialValue: this.route.snapshot.queryParamMap.get('notificationId') }
  );

  constructor() {
    effect(() => {
      const notificationId = this.routeNotificationId();

      if (!notificationId) {
        return;
      }

      const notification = this.facade.findNotificationById(notificationId);
      if (!notification) {
        return;
      }

      this.facade.openDetail(notification);
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { notificationId: null },
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
    });
  }

  ngOnInit(): void {
    this.titleService.set('Notifications');
    this.facade.loadAll();
  }

  onOpen(notif: Notification): void {
    this.facade.openDetail(notif);
  }

  onDelete(id: string): void {
    this.facade.delete(id);
  }

  onToggleRead(id: string): void {
    this.facade.toggleReadState(id);
  }
}
