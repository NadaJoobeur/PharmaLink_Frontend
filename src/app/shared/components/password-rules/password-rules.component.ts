import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { getPasswordRulesState } from '../../validators/password-strength.validator';

@Component({
  selector: 'app-password-rules',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './password-rules.component.html',
  styleUrl: './password-rules.component.scss',
})
export class PasswordRulesComponent {
  @Input() passwordValue = '';
  @Input() visible = false;

  private get rulesState() {
    return getPasswordRulesState(this.passwordValue);
  }

  get hasMinLength(): boolean {
    return this.rulesState.minLength;
  }

  get hasUppercase(): boolean {
    return this.rulesState.uppercase;
  }

  get hasLowercase(): boolean {
    return this.rulesState.lowercase;
  }

  get hasNumber(): boolean {
    return this.rulesState.number;
  }

  get hasSpecialChar(): boolean {
    return this.rulesState.specialChar;
  }
}
