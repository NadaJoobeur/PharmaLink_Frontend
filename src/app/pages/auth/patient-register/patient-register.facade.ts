import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  PATIENT_REGISTER_FALLBACK_ERROR,
  PATIENT_REGISTER_SUCCESS_MESSAGE,
} from './patient-register.constants';
import {
  PatientRegisterAsyncStatus,
  PatientRegistration,
} from './patient-register.model';
import { PatientRegisterService } from './patient-register.service';

@Injectable()
export class PatientRegisterFacade {
  private readonly patientRegisterService = inject(PatientRegisterService);

  readonly status = signal<PatientRegisterAsyncStatus>('idle');
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly loading = computed(() => this.status() === 'loading');
  readonly submitted = computed(() => this.status() === 'success');

  async register(command: PatientRegistration): Promise<void> {
    this.status.set('loading');
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      const successMessage = await firstValueFrom(this.patientRegisterService.register(command));
      this.successMessage.set(successMessage || PATIENT_REGISTER_SUCCESS_MESSAGE);
      this.status.set('success');
    } catch (error: unknown) {
      this.errorMessage.set(this.resolveErrorMessage(error));
      this.status.set('error');
    }
  }

  resetFeedback(): void {
    if (this.status() === 'error') {
      this.status.set('idle');
      this.errorMessage.set(null);
    }
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return PATIENT_REGISTER_FALLBACK_ERROR;
  }
}
