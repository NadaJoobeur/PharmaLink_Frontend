import {
  ChangeDetectionStrategy,
  Component,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reset-password-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reset-password-success.component.html',
  styleUrl: './reset-password-success.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordSuccessComponent {
  readonly backToLogin = output<void>();
}
