import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Assistant, ALL_PERMISSIONS } from '../../../../models/assistant.model';

@Component({
  selector: 'app-assistant-card',
  standalone: true,
  templateUrl: './assistant-card.component.html',
  styleUrl: './assistant-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantCardComponent {
  readonly assistant = input.required<Assistant>();
  readonly edit         = output<Assistant>();
  readonly toggleActive = output<Assistant>();
  readonly delete       = output<Assistant>();

  readonly allPermissions = ALL_PERMISSIONS;

  getInitials(): string {
    const a = this.assistant();
    return `${a.prenom[0]}${a.nom[0]}`.toUpperCase();
  }

  getPermissionLabel(key: string): string {
    return this.allPermissions.find(p => p.key === key)?.label ?? key;
  }

  formatDate(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day: '2-digit', month: 'long', year: 'numeric',
    }).format(new Date(iso));
  }
}