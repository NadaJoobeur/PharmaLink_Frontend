import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PasswordFlowMode } from '../../../core/auth/models/password-flow.model';

@Component({
  selector: 'app-reset-password-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reset-password-success.component.html',
  styleUrl: './reset-password-success.component.scss',
})
export class ResetPasswordSuccessComponent {
  @Input() mode: PasswordFlowMode = 'reset';
  @Output() backToLogin = new EventEmitter<void>();
}
