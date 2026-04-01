import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  AlertTriangle,
  BellOff,
  CheckCircle2,
  Info,
  LucideAngularModule,
  XCircle
} from 'lucide-angular';

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { NotificationType, PatientNotification } from '../../../../core/patient/models/notification.model';

interface NotificationUiConfig {
  readonly icon: typeof CheckCircle2;
  readonly color: string;
  readonly background: string;
}

const NOTIFICATION_CONFIG: Readonly<Record<NotificationType, NotificationUiConfig>> = {
  success: { icon: CheckCircle2, color: '#16A34A', background: '#DCFCE7' },
  warning: { icon: AlertTriangle, color: '#D97706', background: '#FEF3C7' },
  info: { icon: Info, color: '#2563EB', background: '#DBEAFE' },
  error: { icon: XCircle, color: '#DC2626', background: '#FEE2E2' }
};

@Component({
  selector: 'app-patient-notifications-page',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="patient-notifications">
      <header>
        <h2>Notifications</h2>
      </header>

      <section class="patient-notifications__body">
        @if (facade.notifications().length === 0) {
          <div class="patient-notifications__empty">
            <span><lucide-icon [img]="bellOffIcon" [size]="28" /></span>
            <p>Pas de notifications</p>
            <small>Vous serez notifi&eacute; ici des mises &agrave; jour</small>
          </div>
        } @else {
          <div class="patient-notifications__grid">
            @for (notification of facade.notifications(); track notification.id) {
              <button type="button" class="patient-notifications__card" [class.patient-notifications__card--new]="!notification.read" (click)="openNotification(notification)">
                <span class="patient-notifications__icon" [style.backgroundColor]="ui(notification.type).background">
                  <lucide-icon [img]="ui(notification.type).icon" [size]="18" [style.color]="ui(notification.type).color" />
                </span>
                <span class="patient-notifications__content">
                  <span class="patient-notifications__title-row">
                    <span>{{ notification.title }}</span>
                    @if (!notification.read) {
                      <i></i>
                    }
                  </span>
                  <span class="patient-notifications__message">{{ notification.message }}</span>
                  <span class="patient-notifications__time">{{ notification.time }}</span>
                </span>
              </button>
            }
          </div>
        }
      </section>
    </div>
  `,
  styles: [
    `
      .patient-notifications {
        min-height: 100%;
        background: #f8fffe;
      }

      header {
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 24px 20px 12px;
      }

      header h2 {
        margin: 0;
        color: #111827;
        font-size: 20px;
        font-weight: 500;
      }

      .patient-notifications__body {
        padding: 16px 20px 0;
      }

      .patient-notifications__empty {
        padding: 64px 0;
        display: grid;
        justify-items: center;
        text-align: center;
      }

      .patient-notifications__empty span {
        width: 64px;
        height: 64px;
        border-radius: 999px;
        background: #f3f4f6;
        color: #9ca3af;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 16px;
      }

      .patient-notifications__empty p {
        margin: 0 0 4px;
        color: #374151;
      }

      .patient-notifications__empty small {
        color: #6b7280;
        font-size: 14px;
      }

      .patient-notifications__grid {
        display: grid;
        gap: 8px;
      }

      .patient-notifications__card {
        width: 100%;
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        padding: 16px;
        text-align: left;
        display: flex;
        gap: 12px;
        align-items: flex-start;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        transition: all 0.2s ease;
      }

      .patient-notifications__card--new {
        border-color: rgba(14, 165, 164, 0.2);
      }

      .patient-notifications__icon {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .patient-notifications__content {
        flex: 1;
        min-width: 0;
      }

      .patient-notifications__title-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
      }

      .patient-notifications__title-row > span {
        color: #111827;
        font-size: 14px;
      }

      .patient-notifications__title-row i {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: #0ea5a4;
        margin-top: 4px;
      }

      .patient-notifications__message {
        margin-top: 4px;
        color: #6b7280;
        font-size: 13px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .patient-notifications__time {
        margin-top: 6px;
        color: #9ca3af;
        font-size: 11px;
        display: block;
      }

      @media (min-width: 640px) {
        .patient-notifications__grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      button {
        cursor: pointer;
      }

      button:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      @media (hover: hover) {
        .patient-notifications__card:hover {
          box-shadow: 0 10px 20px rgba(15, 23, 42, 0.08);
        }

        .patient-notifications__card--new:hover {
          border-color: rgba(14, 165, 164, 0.4);
        }

        .patient-notifications__card:not(.patient-notifications__card--new):hover {
          border-color: rgba(229, 231, 235, 0.8);
        }
      }

      .patient-notifications__card:active {
        opacity: 0.9;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientNotificationsPageComponent {
  readonly facade = inject(PatientAppFacade);
  private readonly router = inject(Router);

  protected readonly bellOffIcon = BellOff;

  ui(type: NotificationType): NotificationUiConfig {
    return NOTIFICATION_CONFIG[type];
  }

  openNotification(notification: PatientNotification): void {
    this.facade.markNotificationRead(notification.id);
    if (notification.reservationId) {
      void this.router.navigate(['/patient/reservation', notification.reservationId]);
    }
  }
}
