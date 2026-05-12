import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  ALL_PERMISSIONS,
  Assistant
} from '../../../../../core/pharmacy/assistants/models/assistant.model';

// Affiche la liste des assistants avec leurs permissions et leur statut courant.
@Component({
  selector: 'app-assistant-table',
  standalone: true,
  templateUrl: './assistant-table.component.html',
  styleUrl: './assistant-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantTableComponent {
  readonly assistants = input.required<readonly Assistant[]>();
  readonly edit = output<Assistant>();
  readonly delete = output<Assistant>();
  private readonly allPermissions = ALL_PERMISSIONS;

  // Construit le nom complet pour l'affichage.
  getFullName(assistant: Assistant): string {
    return `${assistant.prenom} ${assistant.nom}`;
  }

  // Retourne le libelle lisible d'une permission.
  getPermissionLabel(key: string): string {
    return this.allPermissions.find((permission) => permission.key === key)?.label ?? key;
  }

  // Formate une date ISO pour l'affichage.
  formatDate(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date(iso));
  }

  // Indique si l'assistant est deja operationnel.
  isActiveStatus(assistant: Assistant): boolean {
    return assistant.status === 'ACTIF';
  }

  // Indique si l assistant est reellement suspendu.
  isSuspendedStatus(assistant: Assistant): boolean {
    return assistant.status === 'SUSPENDU';
  }

  // Indique si l assistant attend encore son activation.
  isPendingActivationStatus(assistant: Assistant): boolean {
    return assistant.status === 'EN_ATTENTE_ACTIVATION';
  }

  // Retourne le libelle metier du statut assistant.
  getStatusLabel(assistant: Assistant): string {
    switch (assistant.status) {
      case 'ACTIF':
        return 'Actif';
      case 'SUSPENDU':
        return 'Suspendu';
      case 'EN_ATTENTE_ACTIVATION':
      default:
        return 'En attente d activation';
    }
  }
}
