import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BrandingPanelComponent } from '../../../components/branding-panel/branding-panel.component';
import {
  LoginFormComponent,
  LoginSubmitPayload
} from '../../../components/login-form/login-form.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    BrandingPanelComponent, // Import du composant BrandingPanel
    LoginFormComponent      // Import du composant LoginForm
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {
  private readonly router = inject(Router);

  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  onLoginSubmitted(_: LoginSubmitPayload): void {
    this.loading.set(true);
    this.error.set(null);

    void this.router
      .navigate(['/patient/home'])
      .then((success) => {
        if (!success) {
          this.error.set('Unable to open the patient area.');
        }
      })
      .catch(() => {
        this.error.set('Unable to open the patient area.');
      })
      .finally(() => {
        this.loading.set(false);
      });
  }

}
