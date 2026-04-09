import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forgot-password-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './forgot-password-success.component.html',
  styleUrl: './forgot-password-success.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordSuccessComponent {
  readonly email = input('');
  readonly backToLogin = output<void>();
  readonly resend = output<void>();
}
