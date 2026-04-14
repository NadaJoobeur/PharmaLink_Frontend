import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChildren,
  ElementRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/auth/services/auth.service';
import { AdminLoginResponse } from '../../../core/auth/models/admin-login-response.model';

@Component({
  selector: 'app-totp-form',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './totp-form.component.html',
  styleUrl: './totp-form.component.scss'
})
export class TotpFormComponent implements OnInit, OnDestroy {

  @Input() tempToken: string = '';
  @Output() onTotpSuccess = new EventEmitter<AdminLoginResponse>();
  @Output() onBack = new EventEmitter<void>();
  @Output() onError = new EventEmitter<string>();

  @ViewChildren('codeInput') codeInputs!: QueryList<ElementRef>;

  digits: string[] = ['', '', '', '', '', ''];

  isLoading: boolean = false;
  hasError: boolean = false;
  errorText: string = '';

  timerSeconds: number = 30;
  timerPercent: number = 100;
  private timerInterval: any;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.startTimer();
  }

  ngOnDestroy(): void {
    clearInterval(this.timerInterval);
  }

  handleBack(): void {
    this.onBack.emit();
  }

  private startTimer(): void {
    const now = Math.floor(Date.now() / 1000);
    this.timerSeconds = 30 - (now % 30);
    this.timerPercent = (this.timerSeconds / 30) * 100;

    this.timerInterval = setInterval(() => {
      this.timerSeconds--;
      this.timerPercent = (this.timerSeconds / 30) * 100;

      if (this.timerSeconds <= 0) {
        this.timerSeconds = 30;
        this.timerPercent = 100;
        this.clearDigits();
      }
    }, 1000);
  }

  onDigitInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '');

    this.digits[index] = value.slice(-1);
    this.hasError = false;

    if (value && index < 5) {
      this.focusInput(index + 1);
    }
  }

  onKeyDown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace') {
      if (this.digits[index]) {
        this.digits[index] = '';
      } else if (index > 0) {
        this.digits[index - 1] = '';
        this.focusInput(index - 1);
      }
    }

    if (event.key === 'ArrowLeft' && index > 0) this.focusInput(index - 1);
    if (event.key === 'ArrowRight' && index < 5) this.focusInput(index + 1);

    if (event.key === 'Enter' && this.isComplete) this.onSubmit();
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = event.clipboardData
      ?.getData('text')
      .replace(/\D/g, '')
      .slice(0, 6) ?? '';

    pasted.split('').forEach((char, i) => {
      if (i < 6) this.digits[i] = char;
    });

    const lastIndex = Math.min(pasted.length - 1, 5);
    this.focusInput(lastIndex);
  }

  get isComplete(): boolean {
    return this.digits.every(d => d !== '');
  }

  get codeValue(): number {
    return parseInt(this.digits.join(''));
  }

  private focusInput(index: number): void {
    setTimeout(() => {
      const inputs = this.codeInputs.toArray();
      inputs[index]?.nativeElement.focus();
    }, 0);
  }

  private clearDigits(): void {
    this.digits = ['', '', '', '', '', ''];
    this.focusInput(0);
  }

  onSubmit(): void {
    if (!this.isComplete || this.isLoading) return;

    this.isLoading = true;
    this.hasError = false;

    this.authService.verifyTotp({
      tempToken: this.tempToken,
      totpCode: this.codeValue
    }).subscribe({
      next: (response) => {
        this.isLoading = false;
        clearInterval(this.timerInterval);
        this.onTotpSuccess.emit(response);
      },
      error: () => {
        this.isLoading = false;
        this.hasError = true;
        this.errorText = 'Code incorrect ou expiré — réessayez';
        this.clearDigits();
        this.onError.emit(this.errorText);
      }
    });
  }
}