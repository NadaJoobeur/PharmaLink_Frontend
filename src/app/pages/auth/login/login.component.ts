import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BrandingPanelComponent } from '../../../components/branding-panel/branding-panel.component';
import { LoginFormComponent } from '../../../components/login-form/login-form.component';
import { LoginFacade } from './login.facade';
import { LoginCredentials } from './login.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    BrandingPanelComponent,
    LoginFormComponent,
  ],
  providers: [LoginFacade],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit {
  readonly facade = inject(LoginFacade);

  ngOnInit(): void {
    this.facade.initializeLoginPage();
  }

  async handleLoginSubmit(credentials: LoginCredentials): Promise<void> {
    await this.facade.submitLogin(credentials);
  }
}