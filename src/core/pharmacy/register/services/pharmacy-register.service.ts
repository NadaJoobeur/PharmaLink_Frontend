import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { PharmacyRegisterForm } from '../models/pharmacy-register-form.model';
import { PharmacyRegisterRequest } from '../models/pharmacy-register-request.model';
import { PharmacyResponse } from '../models/pharmacy-response.model';

@Injectable({ providedIn: 'root' })
export class PharmacyRegisterService {
  private readonly baseUrl = `${environment.apiBaseUrl}/api/pharmacie`;

  constructor(private readonly http: HttpClient) {}

  register(form: PharmacyRegisterForm): Observable<PharmacyResponse> {
    const request = this.mapFormToRequest(form);
    const formData = this.buildFormData(request);

    return this.http.post<PharmacyResponse>(
      `${this.baseUrl}/register`,
      formData
    );
  }

  private mapFormToRequest(form: PharmacyRegisterForm): PharmacyRegisterRequest {
    return {
      ownerNom: form.lastName.trim(),
      ownerPrenom: form.firstName.trim(),
      ownerEmail: form.email.trim(),
      ownerTelephone: form.phone.trim(),

      nom: form.pharmacyName.trim(),
      telephone: form.pharmacyPhone.trim(),
      horaires: `${form.openingTime}-${form.closingTime}`,

      numeroBatiment: form.numeroBatiment.trim(),
      rue: form.rue.trim(),
      ville: form.ville.trim(),
      codePostal: Number(form.codePostal),
      pays: form.pays.trim(),

      latitude: form.latitude,
      longitude: form.longitude,

      cnopt: form.cnopt,
      autorisation: form.autorisation
    };
  }

  private buildFormData(request: PharmacyRegisterRequest): FormData {
    const formData = new FormData();

    formData.append('ownerNom', request.ownerNom);
    formData.append('ownerPrenom', request.ownerPrenom);
    formData.append('ownerEmail', request.ownerEmail);
    formData.append('ownerTelephone', request.ownerTelephone);

    formData.append('nom', request.nom);
    formData.append('telephone', request.telephone);
    formData.append('horaires', request.horaires);

    formData.append('numeroBatiment', request.numeroBatiment);
    formData.append('rue', request.rue);
    formData.append('ville', request.ville);
    formData.append('codePostal', request.codePostal.toString());
    formData.append('pays', request.pays);

    formData.append('latitude', request.latitude.toString());
    formData.append('longitude', request.longitude.toString());

    formData.append('cnopt', request.cnopt);
    formData.append('autorisation', request.autorisation);

    return formData;
  }
}