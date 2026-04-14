export type NotificationType = 'reservation' | 'stock';

export interface NotificationItem {
  readonly id: string;
  readonly type: NotificationType;
  readonly title: string;
  readonly createdAt: string;
  readonly isRead: boolean;
}
