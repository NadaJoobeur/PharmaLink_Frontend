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

  // Retourne le libellé lisible d'une permission.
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

  // Indique si l'assistant est déjà activé.
  isActiveStatus(assistant: Assistant): boolean {
    return assistant.status === 'ACTIVE';
  }

  // Retourne le libellé métier du statut assistant.
  getStatusLabel(assistant: Assistant): string {
    return this.isActiveStatus(assistant) ? 'Actif' : 'En attente';
  }
}