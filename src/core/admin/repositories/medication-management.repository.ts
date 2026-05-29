import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AdminPharmacyResponse } from '../models/admin-pharmacy-response.model';
import {
  ADMIN_MEDICATION_DOSAGE_UNIT_OPTIONS,
  AdminMedication,
  AdminMedicationPayload,
  AdminMedicationPharmacyOption,
  AdminMedicationStockLevel,
  BackendAdminMedicationResponse,
  BackendAdminMedicationStockStatus,
  BackendMedicationForme,
  BackendStockCreateRequestDto,
  BackendStockResponseDto,
  BackendStockUpdateRequestDto
} from '../models/medication-management.model';

@Injectable({ providedIn: 'root' })
export class MedicationManagementRepository {
  private readonly http = inject(HttpClient);
  private readonly medicationsBaseUrl = `${environment.apiBaseUrl}/api/admin/medicaments`;
  private readonly pharmaciesBaseUrl = `${environment.apiBaseUrl}/api/admin/pharmacies`;
  private readonly stocksBaseUrl = `${environment.apiBaseUrl}/api/pharmacies`;

  private pharmacyOptionsCache: ReadonlyArray<AdminMedicationPharmacyOption> = [];

  getAll(): Observable<ReadonlyArray<AdminMedication>> {
    return this.http
      .get<ReadonlyArray<BackendAdminMedicationResponse>>(this.medicationsBaseUrl)
      .pipe(
        map((items) => items.map((item) => this.mapMedication(item))),
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error, 'Impossible de charger les médicaments admin.')))
        )
      );
  }

  getPharmacies(): Observable<ReadonlyArray<AdminMedicationPharmacyOption>> {
    return this.http
      .get<ReadonlyArray<AdminPharmacyResponse>>(this.pharmaciesBaseUrl)
      .pipe(
        map((items) => {
          const options = items.map((item) => this.mapPharmacyOption(item));
          this.pharmacyOptionsCache = options;
          return options;
        }),
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error, 'Impossible de charger les pharmacies.')))
        )
      );
  }

  create(payload: AdminMedicationPayload): Observable<AdminMedication> {
    const pharmacyId = Number(payload.pharmacyId);

    if (!Number.isFinite(pharmacyId) || pharmacyId <= 0) {
      return throwError(() => new Error('Pharmacie invalide pour la création du médicament.'));
    }

    return this.http
      .post<BackendStockResponseDto>(
        `${this.stocksBaseUrl}/${pharmacyId}/stocks`,
        this.toCreateRequest(payload)
      )
      .pipe(
        map((response) => this.mapStockResponse(response, String(pharmacyId))),
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error, 'Impossible de créer le médicament.')))
        )
      );
  }

  update(id: string, payload: AdminMedicationPayload): Observable<AdminMedication> {
    const pharmacyId = Number(payload.pharmacyId);

    if (!Number.isFinite(pharmacyId) || pharmacyId <= 0) {
      return throwError(() => new Error('Pharmacie invalide pour la modification du médicament.'));
    }

    return this.http
      .put<BackendStockResponseDto>(
        `${this.stocksBaseUrl}/${pharmacyId}/stocks/${id}`,
        this.toUpdateRequest(payload)
      )
      .pipe(
        map((response) => this.mapStockResponse(response, String(pharmacyId))),
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error, 'Impossible de modifier le médicament.')))
        )
      );
  }

  delete(stockId: string, pharmacyId: string): Observable<void> {
    const normalizedPharmacyId = Number(pharmacyId);

    if (!Number.isFinite(normalizedPharmacyId) || normalizedPharmacyId <= 0) {
      return throwError(() => new Error('Pharmacie invalide pour la suppression du médicament.'));
    }

    return this.http
      .delete<void>(`${this.stocksBaseUrl}/${normalizedPharmacyId}/stocks/${stockId}`)
      .pipe(
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error, 'Impossible de supprimer le médicament.')))
        )
      );
  }

  private mapMedication(response: BackendAdminMedicationResponse): AdminMedication {
    const normalizedDosageUnit = this.normalizeDosageUnitFromApi(response.dosageUnit);

    return {
      id: String(response.stockId),
      stockId: String(response.stockId),
      medicamentId: String(response.medicamentId),
      pharmacyId: String(response.pharmacieId),
      pharmacyName: this.normalizeLabel(response.pharmacieNom, 'Pharmacie non renseignee'),
      pharmacyCity: this.normalizeLabel(response.pharmacieVille, 'Ville non renseignee'),
      name: this.normalizeLabel(response.nomCommercial, 'Médicament non renseigné'),
      dci: this.normalizeLabel(response.dci, '-'),
      dosage: this.formatDosage(response.dosage, response.dosageUnit),
      dosageAmount: this.normalizeLabel(response.dosage, '-'),
      dosageUnit: normalizedDosageUnit,
      forme: this.toFrontendForme(response.forme),
      laboratoire: this.normalizeLabel(response.laboratoire, '-'),
      quantity: Number(response.quantite ?? 0),
      threshold: Number(response.seuilAlerte ?? 0),
      price: Number(response.prixVente ?? 0),
      stockLevel: this.resolveStockLevel(response.statutStock, response.quantite, response.seuilAlerte),
      updatedAt: response.dateMaj
    };
  }

  private mapStockResponse(
    response: BackendStockResponseDto,
    pharmacyId: string
  ): AdminMedication {
    const pharmacy = this.pharmacyOptionsCache.find((item) => item.id === pharmacyId);
    const normalizedDosageUnit = this.normalizeDosageUnitFromApi(response.dosageUnit);

    return {
      id: String(response.stockId),
      stockId: String(response.stockId),
      medicamentId: String(response.medicamentId),
      pharmacyId: String(response.pharmacieId),
      pharmacyName: pharmacy?.name ?? 'Pharmacie non renseignee',
      pharmacyCity: pharmacy?.city ?? 'Ville non renseignee',
      name: this.normalizeLabel(response.nomCommercial, 'Médicament non renseigné'),
      dci: this.normalizeLabel(response.dci, '-'),
      dosage: this.formatDosage(response.dosage, response.dosageUnit),
      dosageAmount: this.normalizeLabel(response.dosage, '-'),
      dosageUnit: normalizedDosageUnit,
      forme: this.toFrontendForme(response.forme),
      laboratoire: this.normalizeLabel(response.laboratoire, '-'),
      quantity: Number(response.quantite ?? 0),
      threshold: Number(response.seuilAlerte ?? 0),
      price: Number(response.prixVente ?? 0),
      stockLevel: this.computeStockLevel(response.quantite, response.seuilAlerte),
      updatedAt: response.dateMaj
    };
  }

  private mapPharmacyOption(response: AdminPharmacyResponse): AdminMedicationPharmacyOption {
    return {
      id: String(response.id),
      name: this.normalizeLabel(response.nom, 'Pharmacie non renseignee'),
      city: this.normalizeLabel(response.ville, 'Ville non renseignee')
    };
  }

  private toCreateRequest(payload: AdminMedicationPayload): BackendStockCreateRequestDto {
    return {
      nomCommercial: payload.name.trim(),
      dci: payload.dci.trim(),
      dosage: payload.dosage.trim(),
      dosageUnit: this.normalizeDosageUnit(payload.dosageUnit),
      forme: this.toBackendForme(payload.forme),
      laboratoire: payload.laboratoire.trim(),
      quantite: Math.max(0, Number(payload.quantity) || 0),
      prixVente: Math.max(0, Number(payload.price) || 0),
      seuilAlerte: Math.max(0, Number(payload.threshold) || 0)
    };
  }

  private toUpdateRequest(payload: AdminMedicationPayload): BackendStockUpdateRequestDto {
    return {
      nomCommercial: payload.name.trim(),
      dci: payload.dci.trim(),
      dosage: payload.dosage.trim(),
      dosageUnit: this.normalizeDosageUnit(payload.dosageUnit),
      forme: this.toBackendForme(payload.forme),
      laboratoire: payload.laboratoire.trim(),
      quantite: Math.max(0, Number(payload.quantity) || 0),
      prixVente: Math.max(0, Number(payload.price) || 0),
      seuilAlerte: Math.max(0, Number(payload.threshold) || 0)
    };
  }

  private toFrontendStockLevel(
    status: BackendAdminMedicationStockStatus
  ): AdminMedicationStockLevel {
    const mapping: Record<BackendAdminMedicationStockStatus, AdminMedicationStockLevel> = {
      DISPONIBLE: 'disponible',
      FAIBLE: 'faible',
      RUPTURE: 'rupture'
    };

    return mapping[status];
  }

  private resolveStockLevel(
    status: BackendAdminMedicationStockStatus | string | null | undefined,
    quantity: number | null | undefined,
    threshold: number | null | undefined
  ): AdminMedicationStockLevel {
    const normalizedStatus = this.normalizeEnum(status);

    if (normalizedStatus === 'DISPONIBLE' || normalizedStatus === 'FAIBLE' || normalizedStatus === 'RUPTURE') {
      return this.toFrontendStockLevel(normalizedStatus);
    }

    return this.computeStockLevel(quantity, threshold);
  }

  private computeStockLevel(
    quantity: number | null | undefined,
    threshold: number | null | undefined
  ): AdminMedicationStockLevel {
    const safeQuantity = Number(quantity ?? 0);
    const safeThreshold = Number(threshold ?? 0);

    if (safeQuantity <= 0) {
      return 'rupture';
    }

    if (safeQuantity < safeThreshold) {
      return 'faible';
    }

    return 'disponible';
  }

  private formatDosage(dosage: string | null | undefined, dosageUnit: string | null | undefined): string {
    const normalizedDosage = this.normalizeLabel(dosage, '');
    const normalizedDosageUnit = this.normalizeLabel(dosageUnit, '');

    if (!normalizedDosage) {
      return '-';
    }

    return normalizedDosageUnit ? `${normalizedDosage} ${normalizedDosageUnit}` : normalizedDosage;
  }

  private normalizeDosageUnit(value: string | null | undefined): string {
    const normalized = value?.trim() ?? '';

    if (!normalized) {
      throw new Error("L unite de dosage est obligatoire.");
    }

    const supportedUnits = new Set(['mg', 'ug', 'g', 'ml', 'UI', '%', 'mg/ml']);

    if (!supportedUnits.has(normalized)) {
      throw new Error("L unite de dosage saisie est invalide.");
    }

    return normalized;
  }

  private normalizeDosageUnitFromApi(value: string | null | undefined): string {
    const normalized = value?.trim() ?? '';

    if (!normalized) {
      return ADMIN_MEDICATION_DOSAGE_UNIT_OPTIONS[0] ?? 'mg';
    }

    const asciiNormalized = normalized
      .replace(/\u00B5/g, 'u')
      .replace(/\u03BC/g, 'u');
    const lowerCased = asciiNormalized.toLowerCase();
    const aliases: Readonly<Record<string, string>> = {
      iu: 'UI',
      'mg/ml': 'mg/ml',
      '%': '%',
      g: 'g',
      mg: 'mg',
      ml: 'ml',
      ug: 'ug'
    };

    const aliased = aliases[lowerCased] ?? aliases[asciiNormalized] ?? asciiNormalized;

    if (ADMIN_MEDICATION_DOSAGE_UNIT_OPTIONS.includes(aliased as (typeof ADMIN_MEDICATION_DOSAGE_UNIT_OPTIONS)[number])) {
      return aliased;
    }

    return ADMIN_MEDICATION_DOSAGE_UNIT_OPTIONS[0] ?? 'mg';
  }

  private toBackendForme(value: string): BackendMedicationForme {
    const normalized = this.normalizeEnum(value);

    const mapping: Record<string, BackendMedicationForme> = {
      COMPRIME: 'COMPRIME',
      GELULE: 'GELULE',
      POUDRE: 'POUDRE',
      SIROP: 'SIROP',
      INJECTABLE: 'INJECTABLE',
      POMMADE: 'POMMADE',
      SUPPOSITOIRE: 'SUPPOSITOIRE'
    };

    const forme = mapping[normalized];

    if (!forme) {
      throw new Error('La forme galenique saisie est invalide.');
    }

    return forme;
  }

  private toFrontendForme(value: BackendMedicationForme | string | null | undefined): string {
    const mapping: Record<BackendMedicationForme, string> = {
      COMPRIME: 'Comprime',
      GELULE: 'Gelule',
      POUDRE: 'Poudre',
      SIROP: 'Sirop',
      INJECTABLE: 'Injectable',
      POMMADE: 'Pommade',
      SUPPOSITOIRE: 'Suppositoire'
    };

    const normalized = this.normalizeEnum(value);

    if (normalized === 'CAPSULE') {
      return 'Gelule';
    }

    return mapping[normalized as BackendMedicationForme] ?? this.normalizeLabel(value, 'Forme inconnue');
  }

  private normalizeEnum(value: string | null | undefined): string {
    return (value ?? '')
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase();
  }

  private normalizeLabel(value: string | null | undefined, fallback: string): string {
    const normalized = value?.trim();
    return normalized && normalized.length > 0 ? normalized : fallback;
  }

  private toErrorMessage(error: HttpErrorResponse, fallback: string): string {
    if (error.status === 0) {
      return 'Impossible de joindre le serveur.';
    }

    const backendError = error.error as { message?: string } | string | null;

    if (typeof backendError === 'string' && backendError.trim().length > 0) {
      return backendError;
    }

    if (
      backendError &&
      typeof backendError === 'object' &&
      backendError.message &&
      backendError.message.trim().length > 0
    ) {
      return backendError.message;
    }

    return fallback;
  }
}
