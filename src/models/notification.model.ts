export type NotificationType   = 'reservation' | 'stock';
export type NotificationFilter = 'all' | 'unread' | 'reservation' | 'stock';

export interface Notification {
  readonly id:        string;
  readonly type:      NotificationType;
  readonly title:     string;
  readonly message:   string;
  readonly details:   string | null;
  readonly isRead:    boolean;
  readonly createdAt: string;
}


