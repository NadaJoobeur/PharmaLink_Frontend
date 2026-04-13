import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { PatientRegisterRepository } from './patient-register.repository';
import {
  MessageResponseDto,
  PatientRegistration,
  PatientRegisterRequestDto,
} from './patient-register.model';

@Injectable({ providedIn: 'root' })
export class PatientRegisterService {
  private readonly repository = inject(PatientRegisterRepository);

  register(command: PatientRegistration): Observable<string> {
    const request = this.toRequestDto(command);

    return this.repository
      .register(request)
      .pipe(map((response: MessageResponseDto) => response.message));
  }

  private toRequestDto(command: PatientRegistration): PatientRegisterRequestDto {
    return {
      firstName: command.firstName.trim(),
      lastName: command.lastName.trim(),
      email: command.email.trim().toLowerCase(),
      phone: command.phone.trim(),
      password: command.password,
      confirmPassword: command.confirmPassword,
      latitude: command.latitude,
      longitude: command.longitude,
    };
  }
}
