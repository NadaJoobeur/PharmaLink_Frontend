// Centralise les regles de navigation push cote frontend.
export type PushSupportedRole = 'patient' | 'pharmacien' | 'assistant';

export const PUSH_ARCHITECTURE_RULES = {
  sseForInAppUpdates: true,
  webPushForOutOfAppNotifications: true,
  businessNotificationsOnly: true,
  reclamationPushExcluded: true
} as const;

export const PUSH_SUPPORTED_ROLES: readonly PushSupportedRole[] = [
  'patient',
  'pharmacien',
  'assistant'
];

export const PUSH_TARGET_FALLBACKS = {
  patientNotifications: '/patient/notifications',
  pharmacyNotifications: '/pharmacy/notifications',
  pharmacyStock: '/pharmacy/stock'
} as const;

// Construit la cible push d une réservation patient.
export function buildPatientReservationPushTarget(
  reservationId: string | number | null | undefined
): string {
  return reservationId
    ? `/patient/reservation/${reservationId}`
    : PUSH_TARGET_FALLBACKS.patientNotifications;
}

// Construit la cible push d une réservation pharmacie.
export function buildPharmacyReservationPushTarget(
  reservationId: string | number | null | undefined
): string {
  return reservationId
    ? `/pharmacy/reservations/${reservationId}`
    : PUSH_TARGET_FALLBACKS.pharmacyNotifications;
}

// Retourne la cible push des notifications stock pharmacie.
export function buildPharmacyStockPushTarget(): string {
  return PUSH_TARGET_FALLBACKS.pharmacyStock;
}

// Retourne la cible push des notifications patient generiques.
export function buildPatientGenericPushTarget(): string {
  return PUSH_TARGET_FALLBACKS.patientNotifications;
}

// Retourne la cible push des notifications pharmacie generiques.
export function buildPharmacyGenericPushTarget(): string {
  return PUSH_TARGET_FALLBACKS.pharmacyNotifications;
}

// Retourne null car les reclamations ne partent jamais en push.
export function buildReclamationPushTarget(): null {
  return null;
}
