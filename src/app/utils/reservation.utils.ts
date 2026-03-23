import { ReservationStatus } from '../models/reservation.model';

export function getStatusLabel(status: ReservationStatus): string {
  const labels: Record<ReservationStatus, string> = {
    [ReservationStatus.EnAttente]: 'En attente',
    [ReservationStatus.Confirmee]: 'Confirmée',
    [ReservationStatus.Refusee]:   'Refusée',
    [ReservationStatus.Recuperee]: 'Récupérée',
    [ReservationStatus.Expiree]:   'Expirée',
    [ReservationStatus.Annulee]:   'Annulée',
  };
  return labels[status];
}

export interface StatusColors {
  bg:  string;
  text: string;
  dot:  string;
}

export function getStatusColor(status: ReservationStatus): StatusColors {
  const colors: Record<ReservationStatus, StatusColors> = {
    [ReservationStatus.EnAttente]: { bg: '#EFF6FF', text: '#1D4ED8', dot: '#3B82F6' },
    [ReservationStatus.Confirmee]: { bg: '#ECFDF5', text: '#15803D', dot: '#22C55E' },
    [ReservationStatus.Refusee]:   { bg: '#FEF2F2', text: '#B91C1C', dot: '#EF4444' },
    [ReservationStatus.Recuperee]: { bg: '#F0FDF4', text: '#166534', dot: '#16A34A' },
    [ReservationStatus.Expiree]:   { bg: '#FFFBEB', text: '#B45309', dot: '#F59E0B' },
    [ReservationStatus.Annulee]:   { bg: '#F9FAFB', text: '#6B7280', dot: '#9CA3AF' },
  };
  return colors[status];
}

// Accepte string ISO — plus de Date objet
export function timeAgo(isoDate: string): string {
  const now  = new Date();
  const diff = Math.floor((now.getTime() - new Date(isoDate).getTime()) / 1000);

  if (diff < 60)    return 'À l\'instant';
  if (diff < 3600)  return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  return `Il y a ${Math.floor(diff / 86400)} j`;
}

export function getInitials(fullName: string): string {
  return fullName
    .split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}