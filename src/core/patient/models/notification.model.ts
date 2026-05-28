import { decodeEscapedUnicode } from '../../utils/text-encoding.util';

export type NotificationType = 'success' | 'warning' | 'info' | 'error';
export type PatientNotificationKind = 'reservation' | 'reclamation' | 'generic';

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
  readonly createdAt: string;
}

export interface PatientNotificationApiResponse {
  readonly id: number;
  readonly title: string;
  readonly message: string;
  readonly type: string;
  readonly read: boolean;
  readonly reservationId?: number | null;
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
    notification.reservationId != null
      ? String(notification.reservationId)
      : extractHashReference(localizedTitle, localizedMessage);

  return {
    id: String(notification.id),
    title: localizedTitle,
    message: localizedMessage,
    time: toRelativeTime(notification.createdAt),
    read: Boolean(notification.read),
    type: toNotificationType(notification.type),
    kind,
    reservationId: kind === 'reservation' ? fallbackReferenceId : undefined,
    reclamationId: kind === 'reclamation' ? fallbackReferenceId : undefined,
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
    return `Votre r\u00e9servation #${createdMatch[1]} est en attente de confirmation.`;
  }

  const statusMatch = /^Your reservation #(\d+) status is now ([a-z_]+)\.$/i.exec(message.trim());
  if (!statusMatch) {
    return message;
  }

  const reservationId = statusMatch[1];
  const statusLabel = toLocalizedReservationStatusLabel(statusMatch[2]);

  if (statusLabel === 'annul\u00e9e') {
    return `Votre r\u00e9servation #${reservationId} a \u00e9t\u00e9 annul\u00e9e.`;
  }

  return `Le statut de votre r\u00e9servation #${reservationId} est maintenant ${statusLabel}.`;
}

function toLocalizedReservationStatusLabel(status: string): string {
  switch (status.trim().toLowerCase()) {
    case 'pending':
      return 'en attente';
    case 'confirmed':
      return 'confirm\u00e9e';
    case 'refused':
      return 'refus\u00e9e';
    case 'cancelled':
      return 'annul\u00e9e';
    case 'expired':
      return 'expir\u00e9e';
    case 'retrieved':
      return 'r\u00e9cup\u00e9r\u00e9e';
    default:
      return decodeEscapedUnicode(status);
  }
}

function toNotificationType(type: string): NotificationType {
  switch ((type ?? '').trim().toUpperCase()) {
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

  if (normalizedApiType === 'ALERT' || combined.includes('reclamation')) {
    return 'reclamation';
  }

  return 'generic';
}

// Normalise le texte pour comparer des variantes avec ou sans accents.
function normalizeForComparison(value: string): string {
  return decodeEscapedUnicode(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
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
    return "\u00c0 l'instant";
  }

  if (diffSeconds < 3600) {
    return `Il y a ${Math.floor(diffSeconds / 60)} min`;
  }

  if (diffSeconds < 86400) {
    return `Il y a ${Math.floor(diffSeconds / 3600)} h`;
  }

  return `Il y a ${Math.floor(diffSeconds / 86400)} j`;
}
