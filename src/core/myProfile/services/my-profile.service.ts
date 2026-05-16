import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  ApiErrorResponseDto,
  ChangeMyPasswordCommand,
  ChangeMyPasswordRequestDto,
  MyProfile,
  MyProfileResponseDto,
  UpdateMyProfileCommand,
  UpdateMyProfileRequestDto
} from '../models/my-profile.model';

// Orchestre les appels backend du profil personnel de l utilisateur connecte.
@Injectable({ providedIn: 'root' })
export class MyProfileService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/me/profile`;

  // Charge le profil personnel de l utilisateur connecte.
  getProfile(): Observable<MyProfile> {
    return this.http.get<MyProfileResponseDto>(this.baseUrl).pipe(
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

  // Charge la photo de profil de l'utilisateur connecte sous forme de Blob.
getProfilePhoto(): Observable<string> {
  return this.http
    .get(`${this.baseUrl}/photo`, { responseType: 'blob' })
    .pipe(
      map((blob) => URL.createObjectURL(blob)),
      catchError((error: HttpErrorResponse) =>
        throwError(() =>
          new Error(
            this.toErrorMessage(
              error,
              'Impossible de charger la photo de profil.'
            )
          )
        )
      )
    );
}

  // Envoie les modifications des informations personnelles au backend.
  updateProfile(command: UpdateMyProfileCommand): Observable<MyProfile> {
    return this.http
      .put<MyProfileResponseDto>(this.baseUrl, this.toUpdateRequestDto(command))
      .pipe(
        map((response) => this.toModel(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() =>
            new Error(
              this.toErrorMessage(
                error,
                'Impossible de mettre à jour le profil personnel.'
              )
            )
          )
        )
      );
  }

  // Envoie la demande de changement de mot de passe au backend.
  changePassword(command: ChangeMyPasswordCommand): Observable<void> {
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

  // Envoie la nouvelle photo de profil de l utilisateur au backend.
  uploadProfilePhoto(file: File): Observable<MyProfile> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http
      .post<MyProfileResponseDto>(`${this.baseUrl}/photo`, formData)
      .pipe(
        map((response) => this.toModel(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() =>
            new Error(
              this.toErrorMessage(
                error,
                'Impossible de mettre à jour la photo de profil.'
              )
            )
          )
        )
      );
  }

  // Convertit le modele UI de profil en payload backend de mise a jour.
  private toUpdateRequestDto(
    command: UpdateMyProfileCommand
  ): UpdateMyProfileRequestDto {
    return {
      nom: command.nom.trim(),
      prenom: command.prenom.trim(),
      telephone: command.telephone.trim()
    };
  }

  // Convertit le modele UI de mot de passe en payload backend de securite.
  private toChangePasswordRequestDto(
    command: ChangeMyPasswordCommand
  ): ChangeMyPasswordRequestDto {
    return {
      currentPassword: command.currentPassword,
      newPassword: command.newPassword,
      confirmPassword: command.confirmPassword
    };
  }

  // Convertit la reponse backend en modele exploitable par les pages de profil.
  private toModel(response: MyProfileResponseDto): MyProfile {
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
      role: response.role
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
