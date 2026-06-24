import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import {
  DemandeApprovisionnementStaff,
  TraiterDemandePayload,
  TypeActionApprovisionnement,
} from '../../../../../core/pharmacy/approvisionnements/models/pharmacy-approvisionnement.model';

interface ActionOption {
  readonly type: TypeActionApprovisionnement;
  readonly label: string;
  readonly tone: 'success' | 'danger' | 'info' | 'neutral';
}

@Component({
  selector: 'app-approvisionnement-process-modal',
  standalone: true,
  templateUrl: './approvisionnement-process-modal.component.html',
  styleUrl: './approvisionnement-process-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovisionnementProcessModalComponent {
  readonly visible = input<boolean>(false);
  readonly demande = input<DemandeApprovisionnementStaff | null>(null);
  readonly loading = input<boolean>(false);
  readonly errorMessage = input<string | null>(null);

  readonly closed = output<void>();
  readonly confirmed = output<TraiterDemandePayload>();
  readonly ordonnanceRequested = output<void>();

  readonly actionSelectionnee = signal<TypeActionApprovisionnement | null>(null);
  readonly delaiEstime = signal('');
  readonly notePharmacien = signal('');
  readonly validationError = signal<string | null>(null);

  readonly actionsDisponibles = computed<readonly ActionOption[]>(() => {
    const statut = this.demande()?.statut;

    if (statut === 'en_attente') {
      return [
        { type: 'accepter', label: 'Accepter', tone: 'success' },
        { type: 'refuser', label: 'Refuser', tone: 'danger' },
      ];
    }

    return [];
  });

  readonly libelleConfirmation = computed(() => {
    switch (this.actionSelectionnee()) {
      case 'accepter':
        return "Confirmer l'acceptation";
      case 'refuser':
        return 'Confirmer le refus';
      case 'disponible':
        return 'Confirmer la disponibilité';
      default:
        return 'Confirmer';
    }
  });

  readonly statutTone = computed<'pending' | 'accepted' | 'available' | 'refused' | 'cancelled'>(() => {
    switch (this.demande()?.statut) {
      case 'en_attente':
        return 'pending';
      case 'acceptee':
        return 'accepted';
      case 'disponible':
        return 'available';
      case 'refusee':
        return 'refused';
      case 'annulee':
        return 'cancelled';
      default:
        return 'pending';
    }
  });

  constructor() {
    effect(
      () => {
        const visible = this.visible();
        const demande = this.demande();

        if (!visible || !demande) {
          return;
        }

        if (demande.statut === 'acceptee') {
          this.actionSelectionnee.set('disponible');
        } else {
          const actions = this.actionsDisponibles();
          const actionParDefaut = actions.length === 1 ? actions[0].type : null;
          this.actionSelectionnee.set(actionParDefaut);
        }

        this.delaiEstime.set('');
        this.notePharmacien.set('');
        this.validationError.set(null);
      },
      { allowSignalWrites: true }
    );
  }

  fermer(): void {
    if (this.loading()) {
      return;
    }

    this.closed.emit();
  }

  selectionnerAction(action: TypeActionApprovisionnement): void {
    this.actionSelectionnee.set(this.actionSelectionnee() === action ? null : action);
    this.validationError.set(null);
  }

  onDelaiInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.delaiEstime.set(input.value);
    this.validationError.set(null);
  }

  onNoteInput(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    this.notePharmacien.set(textarea.value);
    this.validationError.set(null);
  }

  confirmer(): void {
    const action = this.actionSelectionnee();

    if (!action) {
      return;
    }

    if (action === 'accepter' && !this.delaiEstime().trim()) {
      this.validationError.set('Le délai estimé est obligatoire pour accepter la demande.');
      return;
    }

    this.confirmed.emit(this.construirePayload(action));
  }

  patientNomComplet(): string {
    const demande = this.demande();
    if (!demande) {
      return '';
    }

    return `${demande.patientPrenom} ${demande.patientNom}`.trim();
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  statutLabel(): string {
    const statut = this.demande()?.statut;

    switch (statut) {
      case 'en_attente':
        return 'En attente';
      case 'acceptee':
        return 'Acceptée';
      case 'disponible':
        return 'Disponible';
      case 'refusee':
        return 'Refusée';
      case 'annulee':
        return 'Annulée';
      default:
        return '';
    }
  }

  productDetails(): string {
    const demande = this.demande();
    if (!demande) {
      return '';
    }

    const dosage = [demande.dose, demande.unite]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' ');

    return [demande.formePharmaceutique, dosage]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' • ');
  }

  private construirePayload(action: TypeActionApprovisionnement): TraiterDemandePayload {
    const statuts: Record<TypeActionApprovisionnement, string> = {
      accepter: 'acceptee',
      refuser: 'refusee',
      disponible: 'disponible',
    };

    const notePharmacien = this.notePharmacien().trim() || undefined;
    const delaiEstime =
      action === 'accepter' && this.delaiEstime().trim()
        ? this.delaiEstime().trim()
        : undefined;

    return {
      nextStatut: statuts[action],
      notePharmacien,
      delaiEstime,
    };
  }
}