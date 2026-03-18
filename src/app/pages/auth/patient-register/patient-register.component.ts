import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthHeaderComponent } from '../../../components/auth-header/auth-header.component';
import { PatientPersonalInfoComponent } from '../../../components/patient-register-steps/patient-personal-info/patient-personal-info.component';
import { PatientLocationPermissionComponent } from '../../../components/patient-register-steps/patient-location-permission/patient-location-permission.component';
import type { PatientLocationState } from '../../../components/patient-register-steps/patient-location-permission/patient-location-permission.component';

@Component({
  selector: 'app-patient-register',
  standalone: true,
  imports: [
    CommonModule,
    AuthHeaderComponent,
    PatientPersonalInfoComponent,
    PatientLocationPermissionComponent,
  ],
  templateUrl: './patient-register.component.html',
  styleUrl: './patient-register.component.scss',
})
export class PatientRegisterComponent {
  currentStep = 1;
  totalSteps = 2;
  submitted = false;
  loading = false;

  forms: { [key: string]: FormGroup } = {};

  locationGranted = false;

  constructor(private router: Router) {}

  onFormReady(key: string, form: FormGroup): void {
    this.forms[key] = form;
  }

  onLocationStateChange(state: PatientLocationState): void {
    this.locationGranted = state.locationGranted;
  }

  handleNext(): void {
    const identityForm = this.forms['identity'];
    if (!identityForm) {
      return;
    }

    if (identityForm.invalid) {
      identityForm.markAllAsTouched();
      return;
    }

    this.currentStep = 2;
  }

  handlePrevious(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
      return;
    }

    this.router.navigate(['/auth/login']);
  }

  handleSubmit(): void {
    const locationForm = this.forms['location'];
    if (!locationForm) {
      return;
    }

    if (locationForm.invalid || !this.locationGranted) {
      locationForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    setTimeout(() => {
      this.loading = false;
      this.submitted = true;
    }, 1200);
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
