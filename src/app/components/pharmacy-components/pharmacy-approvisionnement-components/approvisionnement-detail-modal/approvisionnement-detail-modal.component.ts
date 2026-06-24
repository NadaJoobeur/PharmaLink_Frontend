import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DemandeApprovisionnementStaff } from '../../../../../core/pharmacy/approvisionnements/models/pharmacy-approvisionnement.model';

@Component({
  selector: 'app-approvisionnement-detail-modal',
  standalone: true,
  templateUrl: './approvisionnement-detail-modal.component.html',
  styleUrl: './approvisionnement-detail-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovisionnementDetailModalComponent {
  readonly visible = input.required<boolean>();
  readonly demande = input<DemandeApprovisionnementStaff | null>(null);

  readonly closed = output<void>();
  readonly ordonnanceRequested = output<void>();

  close(): void {
    this.closed.emit();
  }

  patientNomComplet(): string {
    const demande = this.demande();
    if (!demande) {
      return '';
    }

    return `${demande.patientPrenom} ${demande.patientNom}`.trim();
  }

  statutLabel(): string {
    const statut = this.demande()?.statut;

    switch (statut) {
      case 'en_attente':
        return 'En attente';
      case 'acceptee':
        return 'Acceptee';
      case 'disponible':
        return 'Disponible';
      case 'refusee':
        return 'Refusee';
      case 'annulee':
        return 'Annulee';
      default:
        return '';
    }
  }

  statutClass(): string {
    const statut = this.demande()?.statut;

    switch (statut) {
      case 'en_attente':
        return 'appro-detail__status appro-detail__status--pending';
      case 'acceptee':
        return 'appro-detail__status appro-detail__status--accepted';
      case 'disponible':
        return 'appro-detail__status appro-detail__status--available';
      case 'refusee':
        return 'appro-detail__status appro-detail__status--refused';
      case 'annulee':
        return 'appro-detail__status appro-detail__status--cancelled';
      default:
        return 'appro-detail__status';
    }
  }

  produitDetails(): string {
    const demande = this.demande();
    if (!demande) {
      return '';
    }

    const dosage = [demande.dose, demande.unite]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' ');

    return [demande.formePharmaceutique, dosage]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' - ');
  }

  formatDate(value: string | null | undefined): string {
    if (!value) {
      return '-';
    }

    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value));
  }

  hasTraceStaff(): boolean {
    const demande = this.demande();

    return !!(
      demande?.notePharmacien?.trim() ||
      demande?.delaiEstime?.trim() ||
      (demande && demande.statut !== 'en_attente')
    );
  }
}