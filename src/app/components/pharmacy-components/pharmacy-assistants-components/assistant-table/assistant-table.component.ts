import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ALL_PERMISSIONS, Assistant } from '../../../../models/assistant.model';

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

  getFullName(assistant: Assistant): string {
    return `${assistant.prenom} ${assistant.nom}`;
  }

  getPermissionLabel(key: string): string {
    return this.allPermissions.find((permission) => permission.key === key)?.label ?? key;
  }

  formatDate(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date(iso));
  }
}
