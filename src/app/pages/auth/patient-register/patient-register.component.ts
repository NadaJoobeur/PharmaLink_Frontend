import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthHeaderComponent } from '../../../components/auth-header/auth-header.component';
import {
  PatientIdentityFormModel,
  PatientPersonalInfoComponent,
} from '../../../components/patient-register-steps/patient-personal-info/patient-personal-info.component';
import {
  PatientLocationFormModel,
  PatientLocationPermissionComponent,
  PatientLocationState,
} from '../../../components/patient-register-steps/patient-location-permission/patient-location-permission.component';
import { PatientRegisterFacade } from './patient-register.facade';
import { PatientRegistration } from './patient-register.model';

@Component({
  selector: 'app-patient-register',
  standalone: true,
  imports: [
    CommonModule,
    AuthHeaderComponent,
    PatientPersonalInfoComponent,
    PatientLocationPermissionComponent,
  ],
  providers: [PatientRegisterFacade],
  templateUrl: './patient-register.component.html',
  styleUrl: './patient-register.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientRegisterComponent {
  readonly facade = inject(PatientRegisterFacade);
  private readonly router = inject(Router);

  readonly currentStep = signal<1 | 2>(1);
  readonly totalSteps = 2;
  readonly locationGranted = signal(false);

  private identityForm: FormGroup<PatientIdentityFormModel> | null = null;
  private locationForm: FormGroup<PatientLocationFormModel> | null = null;

  onIdentityFormReady(form: FormGroup<PatientIdentityFormModel>): void {
    this.identityForm = form;
  }

  onLocationFormReady(form: FormGroup<PatientLocationFormModel>): void {
    this.locationForm = form;
  }

  onLocationStateChange(state: PatientLocationState): void {
    this.locationGranted.set(state.locationGranted);
  }

  handleNext(): void {
    const identityForm = this.identityForm;

    if (!identityForm) {
      return;
    }

    if (identityForm.invalid) {
      identityForm.markAllAsTouched();
      return;
    }

    this.facade.resetFeedback();
    this.currentStep.set(2);
  }

  handlePrevious(): void {
    if (this.currentStep() > 1) {
      this.currentStep.set(1);
      this.facade.resetFeedback();
      return;
    }

    this.router.navigate(['/auth/login']);
  }

  resetCurrentStepForm(): void {
    this.facade.resetFeedback();

    if (this.currentStep() === 1) {
      if (!this.identityForm) {
        return;
      }

      this.identityForm.reset({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
      });
      this.identityForm.markAsPristine();
      this.identityForm.markAsUntouched();
      return;
    }

    if (!this.locationForm) {
      return;
    }

    this.locationForm.reset({
      buildingNumber: '',
      street: '',
      city: '',
      postalCode: '',
      latitude: null,
      longitude: null,
    });

    this.locationForm.markAsPristine();
    this.locationForm.markAsUntouched();
    this.locationGranted.set(false);
  }

  async handleSubmit(): Promise<void> {
    const identityForm = this.identityForm;
    const locationForm = this.locationForm;

    if (!identityForm || !locationForm) {
      return;
    }

    if (identityForm.invalid) {
      identityForm.markAllAsTouched();
      this.currentStep.set(1);
      return;
    }

    if (locationForm.invalid || !this.locationGranted()) {
      locationForm.markAllAsTouched();
      return;
    }

    const identity = identityForm.getRawValue();
    const location = locationForm.getRawValue();

    if (location.latitude === null || location.longitude === null) {
      locationForm.markAllAsTouched();
      return;
    }

      const command: PatientRegistration = {
      firstName: identity.firstName,
      lastName: identity.lastName,
      email: identity.email,
      phone: identity.phone,
      password: identity.password,
      confirmPassword: identity.confirmPassword,
      buildingNumber: location.buildingNumber,
      street: location.street,
      city: location.city,
      postalCode: location.postalCode,
      latitude: location.latitude,
      longitude: location.longitude,
    };


    await this.facade.register(command);
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
