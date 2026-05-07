import {
  AdminReclamation,
  ReclamationSourceRole,
  ReclamationStatus,
  toReclamationTypeLabel
} from '../../admin/models/reclamation-management.model';
import { decodeEscapedUnicode } from '../../utils/text-encoding.util';

export interface PharmacyReclamationApiResponse {
  readonly id: number;
  readonly sourceRole: string;
  readonly senderName: string;
  readonly senderEmail: string;
  readonly pharmacyName: string | null;
  readonly claimType: string;
  readonly customClaimType?: string | null;
  readonly message: string;
  readonly status: string;
  readonly response: string | null;
  readonly respondedAt: string | null;
  readonly createdAt: string;
}

export interface PharmacyReclamationStreamPayload {
  readonly event: string;
  readonly reclamationId: number;
  readonly actorName: string;
  readonly reclamation: PharmacyReclamationApiResponse;
  readonly sentAt: string;
}

// Convertit une reclamation API en modele UI partage.
export function toAdminReclamationFromApi(
  reclamation: PharmacyReclamationApiResponse
): AdminReclamation {
  return {
    id: String(reclamation.id),
    sourceRole: normalizeSourceRole(reclamation.sourceRole),
    senderName: decodeEscapedUnicode(reclamation.senderName),
    senderEmail: decodeEscapedUnicode(reclamation.senderEmail),
    claimType: toReclamationTypeLabel(reclamation.claimType, reclamation.customClaimType),
    message: decodeEscapedUnicode(reclamation.message),
    pharmacyName: decodeEscapedUnicode(reclamation.pharmacyName ?? ''),
    createdAt: reclamation.createdAt,
    status: normalizeStatus(reclamation.status),
    response: decodeEscapedUnicode(reclamation.response),
    respondedAt: reclamation.respondedAt
  };
}

// Normalise le role source backend.
function normalizeSourceRole(sourceRole: string): ReclamationSourceRole {
  const normalized = sourceRole.trim().toLowerCase();

  if (normalized.includes('assistant')) {
    return 'assistant';
  }

  if (normalized.includes('pharmacien')) {
    return 'pharmacien';
  }

  return 'patient';
}

// Normalise le statut backend.
function normalizeStatus(status: string): ReclamationStatus {
  const normalized = status.trim().toLowerCase();

  if (normalized.includes('cours')) {
    return 'en_cours';
  }

  if (normalized.includes('traitee')) {
    return 'traitee';
  }

  return 'nouvelle';
}
