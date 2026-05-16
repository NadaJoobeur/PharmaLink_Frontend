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
      ? 'Compte activé avec succès'
      : 'Mot de passe réinitialisé';
  }

  get subtitle(): string {
    if (this.mode !== 'activation') {
      return 'Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.';
    }

    return this.activationTarget === 'assistant'
      ? 'Votre compte assistant a été activé avec succès. Vous pouvez maintenant vous connecter avec votre adresse e-mail et votre mot de passe.'
      : 'Votre compte pharmacien a été activé avec succès. Vous pouvez maintenant vous connecter avec votre adresse e-mail et votre mot de passe.';
  }

  get infoText(): string {
    return this.mode === 'activation'
      ? 'Votre compte est maintenant prêt à être utilisé.'
      : 'Votre compte est maintenant sécurisé avec votre nouveau mot de passe.';
  }
}
