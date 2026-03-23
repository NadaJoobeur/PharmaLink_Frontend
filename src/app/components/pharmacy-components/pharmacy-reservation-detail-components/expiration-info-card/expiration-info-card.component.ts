import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-expiration-info-card',
  standalone: true,
  templateUrl: './expiration-info-card.component.html',
  styleUrl: './expiration-info-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpirationInfoCardComponent {
  readonly expiresAt = input.required<string>();

  formatExpiration(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day:    '2-digit',
      month:  'long',
      year:   'numeric',
      hour:   '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  }
}
