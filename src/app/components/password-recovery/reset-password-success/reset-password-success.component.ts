import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reset-password-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reset-password-success.component.html',
  styleUrl: './reset-password-success.component.scss',
})
export class ResetPasswordSuccessComponent {
  @Output() backToLogin = new EventEmitter<void>();
}
