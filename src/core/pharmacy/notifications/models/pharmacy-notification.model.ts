// Source de vérité pour tous les types UI — ne jamais importer depuis src/models/.
export type NotificationType =
  | 'reservation'
  | 'stock'
  | 'reclamation';

export type NotificationFilter =
  | 'all'
  | 'unread'
  | 'reservation'
  | 'stock'
  | 'reclamation';

export interface Notification {
  readonly id:        string;
  readonly type:      NotificationType;
  readonly title:     string;
  readonly message:   string;
  readonly details:   string | null;
  readonly isRead:    boolean;
  readonly createdAt: string;
}

// Forme brute retournée par GET /api/notifications (champ "read" car DTO Java = Boolean read).
export interface PharmacyNotificationApiResponse {
  readonly id:          number;
  readonly type:        string;
  readonly title:       string;
  readonly message:     string;
  readonly details:     string | null;
  readonly read:        boolean;
  readonly referenceId: number | null;
  readonly createdAt:   string;
}

// Table de correspondance type backend → catégorie UI frontend.
const TYPE_MAP: Record<string, NotificationType> = {
  STOCK_FAIBLE:           'stock',
  STOCK_RUPTURE:          'stock',
  RESERVATION_EN_ATTENTE: 'reservation',
  RESERVATION_CONFIRMEE:  'reservation',
  RESERVATION_EXPIREE:    'reservation',
  RESERVATION_ANNULEE:    'reservation',
  RECLAMATION:            'reclamation',
};

// Convertit une réponse API brute en modèle UI consommé par les composants.
export function versNotification(api: PharmacyNotificationApiResponse): Notification {
  return {
    id:        String(api.id),
    type:      TYPE_MAP[api.type] ?? 'reservation',
    title:     api.title,
    message:   api.message,
    details:   api.details ?? null,
    isRead:    api.read,
    createdAt: api.createdAt,
  };
}