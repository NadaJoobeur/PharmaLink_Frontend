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
  readonly id:          string;
  readonly type:        NotificationType;
  readonly title:       string;
  readonly message:     string;
  readonly details:     string | null;
  readonly isRead:      boolean;
  // stockId, reservationId ou reclamationId selon le type — null si absent.
  readonly referenceId: number | null;
  readonly createdAt:   string;
}

// Forme brute retournée par GET /api/notifications.
// Le backend sérialise le champ sous le nom "reservationId" (nom du champ dans NotificationResponse.java).
export interface PharmacyNotificationApiResponse {
  readonly id:            number;
  readonly type:          string;
  readonly title:         string;
  readonly message:       string;
  readonly details:       string | null;
  readonly read:          boolean;
  readonly reservationId: number | null; // ← nom réel du champ JSON backend
  readonly createdAt:     string;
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
  ALERT:                  'reclamation', // NotificationUtilisateur — réclamation traitée par l'admin
};

// Convertit une réponse API brute en modèle UI consommé par les composants.
export function versNotification(api: PharmacyNotificationApiResponse): Notification {
  return {
    id:          String(api.id),
    type:        TYPE_MAP[api.type] ?? 'stock',
    title:       api.title,
    message:     api.message,
    details:     api.details ?? null,
    isRead:      api.read,
    referenceId: api.reservationId ?? null,
    createdAt:   api.createdAt,
  };
}