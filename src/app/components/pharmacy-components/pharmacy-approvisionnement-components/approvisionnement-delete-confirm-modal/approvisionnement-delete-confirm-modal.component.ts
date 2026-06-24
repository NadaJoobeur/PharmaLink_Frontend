import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DemandeApprovisionnementStaff } from '../../../../../core/pharmacy/approvisionnements/models/pharmacy-approvisionnement.model';

@Component({
  selector: 'app-approvisionnement-delete-confirm-modal',
  standalone: true,
  templateUrl: './approvisionnement-delete-confirm-modal.component.html',
  styleUrl: './approvisionnement-delete-confirm-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovisionnementDeleteConfirmModalComponent {
  readonly visible = input<boolean>(false);
  readonly demande = input<DemandeApprovisionnementStaff | null>(null);
  readonly loading = input<boolean>(false);

  readonly cancelled = output<void>();
  readonly confirmed = output<void>();

  patientNomComplet(demande: DemandeApprovisionnementStaff): string {
    return `${demande.patientPrenom} ${demande.patientNom}`.trim();
  }

  getOrdonnanceLabel(demande: DemandeApprovisionnementStaff): string {
    return demande.ordonnanceId ? 'Avec ordonnance' : 'Sans ordonnance';
  }

  getStatutLabel(statut: DemandeApprovisionnementStaff['statut']): string {
    const labels: Record<DemandeApprovisionnementStaff['statut'], string> = {
      en_attente: 'En attente',
      acceptee: 'Acceptee',
      disponible: 'Disponible',
      refusee: 'Refusee',
      annulee: 'Annulee',
    };

    return labels[statut] ?? statut;
  }

  getProduitLabel(demande: DemandeApprovisionnementStaff): string {
    const dosage = [demande.dose, demande.unite]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' ');

    const details = [demande.formePharmaceutique, dosage]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' • ');

    return details ? `${demande.nomMedicament} (${details})` : demande.nomMedicament;
  }
}
