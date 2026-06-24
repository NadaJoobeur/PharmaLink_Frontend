import { decodeEscapedUnicode } from '../../utils/text-encoding.util';

export type NotificationType = 'success' | 'warning' | 'info' | 'error';
export type PatientNotificationKind = 'reservation' | 'reclamation' | 'approvisionnement' | 'generic';

export interface PatientNotification {
  readonly id: string;
  readonly title: string;
  readonly message: string;
  readonly time: string;
  readonly read: boolean;
  readonly type: NotificationType;
  readonly kind: PatientNotificationKind;
  readonly reservationId?: string;
  readonly reclamationId?: string;
  readonly approvisionnementId?: string;
  readonly createdAt: string;
}

export interface PatientNotificationApiResponse {
  readonly id: number;
  readonly title: string;
  readonly message: string;
  readonly type: string;
  readonly category?: string | null;
  readonly read: boolean;
  readonly reservationId?: number | null;
  readonly approvisionnementId?: number | null;
  readonly createdAt: string;
}

export interface PatientNotificationStreamPayload {
  readonly event: string;
  readonly notification: PatientNotificationApiResponse;
  readonly unreadCount: number;
  readonly sentAt: string;
}

export function toPatientNotificationFromApi(
  notification: PatientNotificationApiResponse
): PatientNotification {
  const decodedTitle = decodeEscapedUnicode(notification.title);
  const decodedMessage = decodeEscapedUnicode(notification.message);
  const localizedTitle = localizeNotificationTitle(decodedTitle, decodedMessage);
  const localizedMessage = localizeNotificationMessage(decodedMessage);
  const kind = toPatientNotificationKind(notification.type, localizedTitle, localizedMessage);
  const fallbackReferenceId =
    notification.approvisionnementId != null
      ? String(notification.approvisionnementId)
      : notification.reservationId != null
      ? String(notification.reservationId)
      : extractHashReference(localizedTitle, localizedMessage);

  return {
    id: String(notification.id),
    title: localizedTitle,
    message: localizedMessage,
    time: toRelativeTime(notification.createdAt),
    read: Boolean(notification.read),
    type: toNotificationType(notification.type, localizedTitle, localizedMessage),
    kind,
    reservationId: kind === 'reservation' ? fallbackReferenceId : undefined,
    reclamationId: kind === 'reclamation' ? fallbackReferenceId : undefined,
    approvisionnementId: kind === 'approvisionnement' ? fallbackReferenceId : undefined,
    createdAt: notification.createdAt
  };
}

function localizeNotificationTitle(title: string, message: string): string {
  const normalizedTitle = normalizeForComparison(title);
  const normalizedMessage = normalizeForComparison(message);

  if (normalizedTitle === 'reservation created') {
    return 'Réservation créée';
  }

  if (normalizedTitle === 'reservation status updated') {
    return /status\s+is\s+now\s+cancelled\./i.test(message)
      ? 'Réservation annulée'
      : 'Statut de réservation mis à jour';
  }

  if (normalizedTitle === 'reclamation mise a jour') {
    return 'Réclamation mise à jour';
  }

  if (normalizedTitle === 'reponse admin recue') {
    return "Réponse de l'administration reçue";
  }

  if (normalizedMessage.includes('nouveau statut')) {
    return 'Réclamation mise à jour';
  }

  return title;
}

function localizeNotificationMessage(message: string): string {
  const createdMatch = /^Your reservation #(\d+) is pending confirmation\.$/i.exec(message.trim());
  if (createdMatch) {
    return `Votre réservation #${createdMatch[1]} est en attente de confirmation.`;
  }

  const statusMatch = /^Your reservation #(\d+) status is now ([a-z_]+)\.$/i.exec(message.trim());
  if (!statusMatch) {
    return message;
  }

  const reservationId = statusMatch[1];
  const statusLabel = toLocalizedReservationStatusLabel(statusMatch[2]);

  if (statusLabel === 'annulée') {
    return `Votre réservation #${reservationId} a été annulée.`;
  }

  return `Le statut de votre réservation #${reservationId} est maintenant ${statusLabel}.`;
}

function toLocalizedReservationStatusLabel(status: string): string {
  switch (status.trim().toLowerCase()) {
    case 'pending':
      return 'en attente';
    case 'confirmed':
      return 'confirmée';
    case 'refused':
      return 'refusée';
    case 'cancelled':
      return 'annulée';
    case 'expired':
      return 'expirée';
    case 'retrieved':
      return 'récupérée';
    default:
      return decodeEscapedUnicode(status);
  }
}

function toNotificationType(type: string, title = '', message = ''): NotificationType {
  const normalizedType = (type ?? '').trim().toUpperCase();
  const combined = normalizeForComparison(`${title} ${message}`);

  if (normalizedType === 'APPROVISIONNEMENT') {
    if (combined.includes('refus')) {
      return 'error';
    }

    if (combined.includes('disponible') || combined.includes('accept')) {
      return 'success';
    }

    return 'info';
  }

  switch (normalizedType) {
    case 'ALERT':
      return 'warning';
    case 'RESERVATION':
      return 'info';
    case 'INFO':
    default:
      return 'success';
  }
}

function toPatientNotificationKind(
  apiType: string,
  title: string,
  message: string
): PatientNotificationKind {
  const normalizedApiType = (apiType ?? '').trim().toUpperCase();
  const combined = normalizeForComparison(`${title} ${message}`);

  if (normalizedApiType === 'RESERVATION') {
    return 'reservation';
  }

  if (normalizedApiType === 'APPROVISIONNEMENT') {
    return 'approvisionnement';
  }

  if (normalizedApiType === 'ALERT' || combined.includes('reclamation')) {
    return 'reclamation';
  }

  return 'generic';
}

// Normalise le texte pour comparer des variantes avec ou sans accents.
function normalizeForComparison(value: string): string {
  return decodeEscapedUnicode(value)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();
}

function extractHashReference(...candidates: Array<string | null | undefined>): string | undefined {
  for (const candidate of candidates) {
    const match = candidate?.match(/#(\d+)/);
    if (match) {
      return match[1];
    }
  }

  return undefined;
}

function toRelativeTime(dateValue: string): string {
  const date = new Date(dateValue);
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (Number.isNaN(date.getTime()) || diffSeconds < 60) {
    return "À l'instant";
  }

  if (diffSeconds < 3600) {
    return `Il y a ${Math.floor(diffSeconds / 60)} min`;
  }

  if (diffSeconds < 86400) {
    return `Il y a ${Math.floor(diffSeconds / 3600)} h`;
  }

  return `Il y a ${Math.floor(diffSeconds / 86400)} j`;
}
