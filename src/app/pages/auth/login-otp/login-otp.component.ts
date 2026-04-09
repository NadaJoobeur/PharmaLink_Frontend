import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BrandingPanelComponent } from '../../../components/branding-panel/branding-panel.component';
import { TotpFormComponent } from '../../../components/totp-form/totp-form.component';
import { TotpSuccessPayload } from '../login/login.model';
import { LoginOtpFacade } from './login-otp.facade';

@Component({
  selector: 'app-login-otp',
  standalone: true,
  imports: [CommonModule, BrandingPanelComponent, TotpFormComponent],
  providers: [LoginOtpFacade],
  templateUrl: './login-otp.component.html',
  styleUrl: './login-otp.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginOtpComponent implements OnInit {
  readonly facade = inject(LoginOtpFacade);

  ngOnInit(): void {
    this.facade.initializeOtpPage();
  }

  handleTotpSuccess(response: TotpSuccessPayload): void {
    this.facade.handleTotpSuccess(response);
  }

  handleBack(): void {
    this.facade.backToLoginPage();
  }
}
