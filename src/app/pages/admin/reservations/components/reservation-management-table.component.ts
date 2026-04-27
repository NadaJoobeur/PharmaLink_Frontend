import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Eye, LucideAngularModule } from 'lucide-angular';

import {
  StatutReservation,
  getLibelleStatut,
} from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { AdminReservation } from '../../../../../core/admin/models/admin-reservation.model';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';

interface StyleBadge {
  readonly bgClass:   string;
  readonly textClass: string;
}

@Component({
  selector: 'app-reservation-management-table',
  standalone: true,
  imports: [DatePipe, LucideAngularModule, AdminStatusBadgeComponent],
  templateUrl: './reservation-management-table.component.html',
  styleUrl: './reservation-management-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationManagementTableComponent {
  readonly eyeIcon = Eye;

  readonly reservations = input.required<ReadonlyArray<AdminReservation>>();
  readonly open         = output<string>();

  openReservation(id: string): void { this.open.emit(id); }

  // Retourne le libelle francais du statut via la fonction partagee du modele core.
  getStatusLabel(statut: StatutReservation): string {
    return getLibelleStatut(statut);
  }

  // Retourne les classes CSS du badge selon le statut.
  getStatusStyle(statut: StatutReservation): StyleBadge {
    switch (statut) {
      case StatutReservation.Confirmee:  return { bgClass: 'status-success-bg', textClass: 'status-success-text' };
      case StatutReservation.EnAttente:  return { bgClass: 'status-warning-bg', textClass: 'status-warning-text' };
      case StatutReservation.Refusee:
      case StatutReservation.Expiree:    return { bgClass: 'status-danger-bg',  textClass: 'status-danger-text'  };
      case StatutReservation.Recuperee:  return { bgClass: 'status-teal-bg',    textClass: 'status-teal-text'    };
      default:                           return { bgClass: 'status-blue-bg',    textClass: 'status-blue-text'    };
    }
  }

  // Construit le resume des medicaments pour la colonne de la table.
  getMedicationSummary(reservation: AdminReservation): string {
    return reservation.medicaments.map(m => `${m.nom} x${m.quantite}`).join(' | ');
  }
}