import { decodeEscapedUnicode } from '../../../utils/text-encoding.util';

export type NotificationType =
  | 'reservation'
  | 'approvisionnement'
  | 'stock'
  | 'reclamation';

export type NotificationFilter =
  | 'all'
  | 'unread'
  | 'reservation'
  | 'approvisionnement'
  | 'stock'
  | 'reclamation';

export interface Notification {
  readonly id: string;
  readonly type: NotificationType;
  readonly title: string;
  readonly message: string;
  readonly details: string | null;
  readonly isRead: boolean;
  readonly referenceId: number | null;
  readonly createdAt: string;
}

export interface PharmacyNotificationApiResponse {
  readonly id: number;
  readonly type: string;
  readonly category?: string | null;
  readonly title: string;
  readonly message: string;
  readonly details: string | null;
  readonly read: boolean;
  readonly reservationId: number | null;
  readonly approvisionnementId?: number | null;
  readonly createdAt: string;
}

export interface PharmacyNotificationStreamPayload {
  readonly event: string;
  readonly notification: PharmacyNotificationApiResponse;
  readonly unreadCount: number;
  readonly sentAt: string;
}

const TYPE_MAP: Record<string, NotificationType> = {
  STOCK_FAIBLE: 'stock',
  STOCK_RUPTURE: 'stock',
  RESERVATION_EN_ATTENTE: 'reservation',
  RESERVATION_CONFIRMEE: 'reservation',
  RESERVATION_EXPIREE: 'reservation',
  RESERVATION_ANNULEE: 'reservation',
  RECLAMATION: 'reclamation',
  ALERT: 'reclamation',
  APPROVISIONNEMENT: 'approvisionnement'
};

function resolveNotificationType(api: PharmacyNotificationApiResponse): NotificationType {
  if (TYPE_MAP[api.type]) {
    return TYPE_MAP[api.type];
  }

  if (api.type?.startsWith('APPROVISIONNEMENT')) {
    return 'approvisionnement';
  }

  if (api.category === 'APPROVISIONNEMENT') {
    return 'approvisionnement';
  }

  return 'stock';
}

export function versNotification(api: PharmacyNotificationApiResponse): Notification {
  return {
    id: String(api.id),
    type: resolveNotificationType(api),
    title: decodeEscapedUnicode(api.title),
    message: decodeEscapedUnicode(api.message),
    details: api.details ? decodeEscapedUnicode(api.details) : null,
    isRead: api.read,
    referenceId: api.approvisionnementId ?? api.reservationId ?? null,
    createdAt: api.createdAt
  };
}

export function extractReclamationReferenceId(
  notification: Pick<Notification, 'type' | 'referenceId' | 'title' | 'message' | 'details'>
): number | null {
  if (notification.type !== 'reclamation') {
    return null;
  }

  if (notification.referenceId != null) {
    return notification.referenceId;
  }

  const candidates = [notification.details, notification.message, notification.title];

  for (const candidate of candidates) {
    const match = candidate?.match(/#(\d+)/);

    if (match) {
      return Number(match[1]);
    }
  }

  return null;
}

export function getDashboardNotificationKey(notification: Notification): string {
  const reclamationId = extractReclamationReferenceId(notification);

  if (reclamationId != null) {
    return `reclamation:${reclamationId}`;
  }

  return `notification:${notification.id}`;
}