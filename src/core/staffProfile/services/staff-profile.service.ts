import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiErrorResponseDto,
  ChangePasswordCommand,
  ChangePasswordRequestDto,
  StaffProfile,
  StaffProfileResponseDto,
  UpdateStaffProfileCommand,
  UpdateStaffProfileRequestDto,
} from '../models/staff-profile.model';

// Orchestre les appels backend du profil personnel du staff et convertit les modeles.
@Injectable({ providedIn: 'root' })
export class StaffProfileService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/staff/profile`;

  // Charge le profil personnel du membre du staff connecte.
  getProfile(): Observable<StaffProfile> {
    return this.http.get<StaffProfileResponseDto>(this.baseUrl).pipe(
      map((response) => this.toModel(response)),
      catchError((error: HttpErrorResponse) =>
        throwError(() =>
          new Error(
            this.toErrorMessage(
              error,
              'Impossible de charger le profil personnel.'
            )
          )
        )
      )
    );
  }

  // Envoie les modifications des informations personnelles du staff au backend.
  updateProfile(command: UpdateStaffProfileCommand): Observable<StaffProfile> {
    return this.http
      .put<StaffProfileResponseDto>(this.baseUrl, this.toUpdateRequestDto(command))
      .pipe(
        map((response) => this.toModel(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() =>
            new Error(
              this.toErrorMessage(
                error,
                'Impossible de mettre a jour le profil personnel.'
              )
            )
          )
        )
      );
  }

  // Envoie la demande de changement de mot de passe au backend.
  changePassword(command: ChangePasswordCommand): Observable<void> {
    return this.http
      .put<void>(`${this.baseUrl}/password`, this.toChangePasswordRequestDto(command))
      .pipe(
        catchError((error: HttpErrorResponse) =>
          throwError(() =>
            new Error(
              this.toErrorMessage(
                error,
                'Impossible de modifier le mot de passe.'
              )
            )
          )
        )
      );
  }

  // Envoie la nouvelle photo de profil du membre du staff au backend.
  uploadProfilePhoto(file: File): Observable<StaffProfile> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http
      .post<StaffProfileResponseDto>(`${this.baseUrl}/photo`, formData)
      .pipe(
        map((response) => this.toModel(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() =>
            new Error(
              this.toErrorMessage(
                error,
                'Impossible de mettre a jour la photo de profil.'
              )
            )
          )
        )
      );
  }

  // Convertit le modele UI de profil en payload backend de mise a jour.
  private toUpdateRequestDto(
    command: UpdateStaffProfileCommand
  ): UpdateStaffProfileRequestDto {
    return {
      nom: command.nom.trim(),
      prenom: command.prenom.trim(),
      telephone: command.telephone.trim(),
    };
  }

  // Convertit le modele UI de mot de passe en payload backend de securite.
  private toChangePasswordRequestDto(
    command: ChangePasswordCommand
  ): ChangePasswordRequestDto {
    return {
      currentPassword: command.currentPassword,
      newPassword: command.newPassword,
      confirmPassword: command.confirmPassword,
    };
  }

  // Convertit la reponse backend en modele exploitable par la page staff.
  private toModel(response: StaffProfileResponseDto): StaffProfile {
    return {
      id: String(response.id),
      nom: response.nom,
      prenom: response.prenom,
      email: response.email,
      telephone: response.telephone,
      photoPath:
        typeof response.photoPath === 'string' &&
        response.photoPath.trim().length > 0
          ? response.photoPath
          : null,
      role: response.role,
    };
  }

  // Convertit une erreur HTTP en message clair pour l interface.
  private toErrorMessage(
    error: HttpErrorResponse,
    fallbackMessage: string
  ): string {
    if (error.status === 0) {
      return 'Impossible de joindre le serveur.';
    }

    const backendError = error.error as ApiErrorResponseDto | string | null;

    if (typeof backendError === 'string' && backendError.trim().length > 0) {
      return backendError;
    }

    if (
      backendError &&
      typeof backendError === 'object' &&
      backendError.message?.trim()
    ) {
      return backendError.message;
    }

    return fallbackMessage;
  }
}
