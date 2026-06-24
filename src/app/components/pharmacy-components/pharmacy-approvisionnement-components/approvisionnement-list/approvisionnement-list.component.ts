import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';
import {
  DemandeApprovisionnementStaff,
  StatutDemandeStaff,
} from '../../../../../core/pharmacy/approvisionnements/models/pharmacy-approvisionnement.model';

interface StyleBadge {
  readonly bgClass: string;
  readonly textClass: string;
}

@Component({
  selector: 'app-approvisionnement-list',
  standalone: true,
  imports: [AdminStatusBadgeComponent],
  templateUrl: './approvisionnement-list.component.html',
  styleUrl: './approvisionnement-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovisionnementListComponent {
  readonly demandes = input<readonly DemandeApprovisionnementStaff[]>([]);

  readonly details = output<DemandeApprovisionnementStaff>();
  readonly traiter = output<DemandeApprovisionnementStaff>();
  readonly supprimer = output<DemandeApprovisionnementStaff>();
  readonly voirOrdonnance = output<DemandeApprovisionnementStaff>();

  getStatusStyle(statut: StatutDemandeStaff): StyleBadge {
    switch (statut) {
      case 'acceptee':
        return { bgClass: 'status-blue-bg', textClass: 'status-blue-text' };
      case 'en_attente':
        return { bgClass: 'status-warning-bg', textClass: 'status-warning-text' };
      case 'refusee':
        return { bgClass: 'status-danger-bg', textClass: 'status-danger-text' };
      case 'disponible':
        return { bgClass: 'status-success-bg', textClass: 'status-success-text' };
      default:
        return { bgClass: 'status-neutral-bg', textClass: 'status-neutral-text' };
    }
  }

  getStatutLabel(statut: StatutDemandeStaff): string {
    const labels: Record<StatutDemandeStaff, string> = {
      en_attente: 'En attente',
      acceptee: 'Acceptee',
      disponible: 'Disponible',
      refusee: 'Refusee',
      annulee: 'Annulee'
    };

    return labels[statut] ?? statut;
  }

  patientNomComplet(demande: DemandeApprovisionnementStaff): string {
    return `${demande.patientPrenom} ${demande.patientNom}`.trim();
  }

  tempsEcoule(dateIso: string): string {
    const now = Date.now();
    const target = new Date(dateIso).getTime();
    const diffMinutes = Math.max(1, Math.round((now - target) / 60000));

    if (diffMinutes < 60) {
      return `Il y a ${diffMinutes} min`;
    }

    const diffHours = Math.round(diffMinutes / 60);
    if (diffHours < 24) {
      return `Il y a ${diffHours} h`;
    }

    const diffDays = Math.round(diffHours / 24);
    return `Il y a ${diffDays} j`;
  }

  peutTraiter(demande: DemandeApprovisionnementStaff): boolean {
    return demande.statut === 'en_attente' || demande.statut === 'acceptee';
  }

  getMessageResume(demande: DemandeApprovisionnementStaff): string {
    if (demande.message?.trim()) {
      return demande.message.trim();
    }

    if (demande.notePharmacien?.trim()) {
      return demande.notePharmacien.trim();
    }

    return '-';
  }

  getLibelleOrdonnance(hasOrdonnance: boolean): string {
    return hasOrdonnance ? 'Avec ordonnance' : 'Sans ordonnance';
  }

  getMedicationSecondaryLine(demande: DemandeApprovisionnementStaff): string {
    const dosage = [demande.dose, demande.unite]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' ');

    return [demande.formePharmaceutique, dosage]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' - ');
  }

  ouvrirDetails(demande: DemandeApprovisionnementStaff): void {
    this.details.emit(demande);
  }

  stopRowClick(event: Event): void {
    event.stopPropagation();
  }
}