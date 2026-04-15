import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiErrorResponseDto,
  PharmacyProfile,
  PharmacyProfileCommand,
  PharmacyProfileResponseDto,
  UpdatePharmacyProfileRequestDto,
} from '../models/pharmacy-profile.model';

@Injectable({ providedIn: 'root' })
// Orchestre les appels backend du profil pharmacie et convertit les modeles.
export class PharmacyProfileService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/pharmacien/profile/pharmacy`;

  // Charge le profil pharmacie du pharmacien connecte.
  getProfile(): Observable<PharmacyProfile> {
    return this.http.get<PharmacyProfileResponseDto>(this.baseUrl).pipe(
      map((response) => this.toModel(response)),
      catchError((error: HttpErrorResponse) =>
        throwError(() => new Error(this.toErrorMessage(error)))
      )
    );
  }

  // Envoie les modifications du profil pharmacie au backend.
  updateProfile(command: PharmacyProfileCommand): Observable<PharmacyProfile> {
    return this.http
      .put<PharmacyProfileResponseDto>(this.baseUrl, this.toRequestDto(command))
      .pipe(
        map((response) => this.toModel(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error)))
        )
      );
  }

  // Convertit le modele UI en payload backend.
  private toRequestDto(
    command: PharmacyProfileCommand
  ): UpdatePharmacyProfileRequestDto {
    return {
      nom: command.name.trim(),
      telephone: command.phone.trim(),
      horaires: command.openingHours.trim(),
      numeroBatiment: command.buildingNumber.trim(),
      rue: command.street.trim(),
      ville: command.city.trim(),
      codePostal: Number.parseInt(command.postalCode.trim(), 10),
      pays: command.pays.trim(),
    };
  }

  // Convertit la reponse backend en modele UI.
  private toModel(response: PharmacyProfileResponseDto): PharmacyProfile {
    return {
      id: String(response.id),
      name: response.nom,
      phone: response.telephone,
      openingHours: response.horaires,
      isOpen: response.estOuvert,
      buildingNumber: response.numeroBatiment,
      street: response.rue,
      city: response.ville,
      postalCode: String(response.codePostal),
      pays: response.pays,
      updatedAt: response.dateMiseAJour,
    };
  }

  // Convertit une erreur HTTP en message exploitable par la page.
  private toErrorMessage(error: HttpErrorResponse): string {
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

    return 'Une erreur est survenue lors du chargement de la pharmacie.';
  }
}
