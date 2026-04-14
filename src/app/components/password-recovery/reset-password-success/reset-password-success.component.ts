import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { PasswordFlowMode } from '../../../../core/auth/models/password-flow.model';

type ActivationTarget = 'pharmacien' | 'assistant';

@Component({
  selector: 'app-reset-password-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reset-password-success.component.html',
  styleUrl: './reset-password-success.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordSuccessComponent {
  @Input() mode: PasswordFlowMode = 'reset';
  @Input() activationTarget: ActivationTarget = 'pharmacien';
  @Output() backToLogin = new EventEmitter<void>();

  get title(): string {
    return this.mode === 'activation'
      ? 'Compte active avec succes'
      : 'Mot de passe reinitialise';
  }

  get subtitle(): string {
    if (this.mode !== 'activation') {
      return 'Votre mot de passe a ete reinitialise avec succes. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.';
    }

    return this.activationTarget === 'assistant'
      ? 'Votre compte assistant a ete active avec succes. Vous pouvez maintenant vous connecter avec votre adresse email et votre mot de passe.'
      : 'Votre compte pharmacien a ete active avec succes. Vous pouvez maintenant vous connecter avec votre adresse email et votre mot de passe.';
  }

  get infoText(): string {
    return this.mode === 'activation'
      ? 'Votre compte est maintenant pret a etre utilise.'
      : 'Votre compte est maintenant securise avec votre nouveau mot de passe.';
  }
}