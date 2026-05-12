import { ReservationStatus } from '../../core/shared/models/reservation-workflow.model';

export function getStatusLabel(status: ReservationStatus): string {
  const labels: Record<ReservationStatus, string> = {
    [ReservationStatus.EnAttente]: 'En attente',
    [ReservationStatus.Confirmee]: 'ConfirmÃ©e',
    [ReservationStatus.Refusee]:   'RefusÃ©e',
    [ReservationStatus.Recuperee]: 'RÃ©cupÃ©rÃ©e',
    [ReservationStatus.Expiree]:   'ExpirÃ©e',
    [ReservationStatus.Annulee]:   'AnnulÃ©e',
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
    [ReservationStatus.EnAttente]: { bg: '#FEF3C7', text: '#D97706', dot: '#D97706' },
    [ReservationStatus.Confirmee]: { bg: '#DCFCE7', text: '#16A34A', dot: '#16A34A' },
    [ReservationStatus.Refusee]:   { bg: '#FEE2E2', text: '#DC2626', dot: '#DC2626' },
    [ReservationStatus.Recuperee]: { bg: '#CCFBF1', text: '#0F766E', dot: '#0F766E' },
    [ReservationStatus.Expiree]:   { bg: '#FEE2E2', text: '#DC2626', dot: '#DC2626' },
    [ReservationStatus.Annulee]:   { bg: '#F3F4F6', text: '#6B7280', dot: '#9CA3AF' },
  };
  return colors[status];
}

// Accepte string ISO â€” plus de Date objet
export function timeAgo(isoDate: string): string {
  const now  = new Date();
  const diff = Math.floor((now.getTime() - new Date(isoDate).getTime()) / 1000);

  if (diff < 60)    return 'Ã€ l\'instant';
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
