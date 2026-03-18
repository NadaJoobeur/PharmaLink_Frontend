import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forgot-password-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './forgot-password-success.component.html',
  styleUrl: './forgot-password-success.component.scss',
})
export class ForgotPasswordSuccessComponent {
  @Input() email = '';
  @Output() backToLogin = new EventEmitter<void>();
  @Output() resend = new EventEmitter<void>();
}
