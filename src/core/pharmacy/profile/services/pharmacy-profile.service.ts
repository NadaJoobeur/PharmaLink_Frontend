import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiErrorResponseDto,
  PharmacyDocumentsCommand,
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
  private readonly onboardingUrl = `${environment.apiBaseUrl}/api/pharmacien/onboarding`;

  // Charge le profil pharmacie du pharmacien connecte.
  getProfile(): Observable<PharmacyProfile> {
    return this.http.get<PharmacyProfileResponseDto>(this.baseUrl).pipe(
      map((response) => this.toModel(response)),
      catchError((error: HttpErrorResponse) =>
        throwError(() =>
          new Error(
            this.toErrorMessage(
              error,
              'Impossible de charger les informations de la pharmacie.'
            )
          )
        )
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
          throwError(() =>
            new Error(
              this.toErrorMessage(
                error,
                'Impossible de mettre a jour les informations de la pharmacie.'
              )
            )
          )
        )
      );
  }

  // Envoie les documents justificatifs au backend.
  uploadDocuments(
    command: PharmacyDocumentsCommand
  ): Observable<PharmacyProfile> {
    const formData = new FormData();

    if (command.cnopt) {
      formData.append('cnopt', command.cnopt);
    }

    if (command.autorisation) {
      formData.append('autorisation', command.autorisation);
    }

    return this.http
      .post<PharmacyProfileResponseDto>(`${this.baseUrl}/documents`, formData)
      .pipe(
        map((response) => this.toModel(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() =>
            new Error(
              this.toErrorMessage(
                error,
                'Impossible de mettre a jour les documents justificatifs.'
              )
            )
          )
        )
      );
  }

  // Finalise l onboarding pharmacien avec une seule requete multipart.
  completeOnboarding(
    profile: PharmacyProfileCommand,
    documents: PharmacyDocumentsCommand
  ): Observable<PharmacyProfile> {
    return this.http
      .post<PharmacyProfileResponseDto>(
        `${this.onboardingUrl}/complete`,
        this.buildOnboardingFormData(profile, documents)
      )
      .pipe(
        map((response) => this.toModel(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() =>
            new Error(
              this.toErrorMessage(
                error,
                'Impossible de finaliser la completion de la pharmacie.'
              )
            )
          )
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
      latitude: command.latitude,
      longitude: command.longitude,
    };
  }

  // Construit le payload multipart du premier onboarding pharmacien.
  private buildOnboardingFormData(
    profile: PharmacyProfileCommand,
    documents: PharmacyDocumentsCommand
  ): FormData {
    const formData = new FormData();

    formData.append('nom', profile.name.trim());
    formData.append('telephone', profile.phone.trim());
    formData.append('horaires', profile.openingHours.trim());
    formData.append('numeroBatiment', profile.buildingNumber.trim());
    formData.append('rue', profile.street.trim());
    formData.append('ville', profile.city.trim());
    formData.append('codePostal', profile.postalCode.trim());
    formData.append('pays', profile.pays.trim());
    formData.append('latitude', String(profile.latitude));
    formData.append('longitude', String(profile.longitude));

    if (documents.cnopt) {
      formData.append('cnopt', documents.cnopt);
    }

    if (documents.autorisation) {
      formData.append('autorisation', documents.autorisation);
    }

    return formData;
  }

  // Convertit la reponse backend en modele UI.
  private toModel(response: PharmacyProfileResponseDto): PharmacyProfile {
    return {
      id: String(response.id),
      name: response.nom,
      phone: response.telephone ?? '',
      openingHours: response.horaires ?? '',
      isOpen: response.estOuvert,
      buildingNumber: response.numeroBatiment ?? '',
      street: response.rue ?? '',
      city: response.ville ?? '',
      postalCode:
        response.codePostal === null ? '' : String(response.codePostal),
      pays: response.pays ?? '',
      latitude:
        typeof response.latitude === 'number' ? response.latitude : null,
      longitude:
        typeof response.longitude === 'number' ? response.longitude : null,
      cnoptUploaded: !!response.cnoptUploaded,
      autorisationUploaded: !!response.autorisationUploaded,
      updatedAt: response.dateMiseAJour,
    };
  }

  // Convertit une erreur HTTP en message exploitable par la page.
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
