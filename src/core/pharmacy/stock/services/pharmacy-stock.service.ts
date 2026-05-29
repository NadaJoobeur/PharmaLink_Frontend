import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, defer, map, throwError } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { AuthStorageService } from '../../../auth/services/auth-storage.service';
import { StockFormValue } from '../models/stock-form.model';
import {
  BackendFormeGalenique,
  STOCK_DOSAGE_UNIT_OPTIONS,
  StockAlertItem,
  StockCreateRequestDto,
  StockLevel,
  StockResponseDto,
  StockUpdateRequestDto,
} from '../models/stock.model';

// Service branchant le stock pharmacie sur les endpoints backend.
@Injectable({ providedIn: 'root' })
export class PharmacyStockService {
  private readonly http = inject(HttpClient);
  private readonly authStorage = inject(AuthStorageService);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/pharmacies`;

  // Charge tous les stocks de la pharmacie connectee.
  getAll(search?: string): Observable<StockAlertItem[]> {
    return defer(() => {
      const pharmacieId = this.getRequiredPharmacyId();
      const params =
        search && search.trim().length > 0
          ? new HttpParams().set('search', search.trim())
          : undefined;

      return this.http
        .get<StockResponseDto[]>(`${this.baseUrl}/${pharmacieId}/stocks`, { params })
        .pipe(
          map((items) => items.map((item) => this.toStockAlertItem(item))),
          catchError((error: HttpErrorResponse) =>
            throwError(() => new Error(this.toErrorMessage(error, 'Impossible de charger le stock.')))
          )
        );
    });
  }

  // Charge uniquement les stocks en alerte de la pharmacie connectee.
  getAlerts(): Observable<StockAlertItem[]> {
    return defer(() => {
      const pharmacieId = this.getRequiredPharmacyId();

      return this.http
        .get<StockResponseDto[]>(`${this.baseUrl}/${pharmacieId}/stocks/alerts`)
        .pipe(
          map((items) => items.map((item) => this.toStockAlertItem(item))),
          catchError((error: HttpErrorResponse) =>
            throwError(() => new Error(this.toErrorMessage(error, 'Impossible de charger les alertes stock.')))
          )
        );
    });
  }

  // Cree un nouveau stock pour la pharmacie connectee.
  create(payload: StockFormValue): Observable<StockAlertItem> {
    return defer(() => {
      const pharmacieId = this.getRequiredPharmacyId();

      return this.http
        .post<StockResponseDto>(
          `${this.baseUrl}/${pharmacieId}/stocks`,
          this.toCreateRequestDto(payload)
        )
        .pipe(
          map((item) => this.toStockAlertItem(item)),
          catchError((error: HttpErrorResponse) =>
            throwError(() => new Error(this.toErrorMessage(error, 'Impossible d ajouter le médicament.')))
          )
        );
    });
  }

  // Met a jour completement le stock existant et son identite medicament.
  update(stockId: string, payload: StockFormValue): Observable<StockAlertItem> {
    return defer(() => {
      const pharmacieId = this.getRequiredPharmacyId();

      return this.http
        .put<StockResponseDto>(
          `${this.baseUrl}/${pharmacieId}/stocks/${stockId}`,
          this.toUpdateRequestDto(payload)
        )
        .pipe(
          map((item) => this.toStockAlertItem(item)),
          catchError((error: HttpErrorResponse) =>
            throwError(() => new Error(this.toErrorMessage(error, 'Impossible de modifier le stock.')))
          )
        );
    });
  }

  // Charge un stock précis de la pharmacie connectée — utilisé par le modal de notification.
  getById(stockId: string): Observable<StockAlertItem> {
    return defer(() => {
      const pharmacieId = this.getRequiredPharmacyId();
      return this.http
        .get<StockResponseDto>(`${this.baseUrl}/${pharmacieId}/stocks/${stockId}`)
        .pipe(
          map(item => this.toStockAlertItem(item)),
          catchError((error: HttpErrorResponse) =>
            throwError(() => new Error(this.toErrorMessage(error, 'Impossible de charger le médicament.')))
          )
        );
    });
  }

  // Supprime un stock existant de la pharmacie connectee.
  delete(stockId: string): Observable<void> {
    return defer(() => {
      const pharmacieId = this.getRequiredPharmacyId();

      return this.http
        .delete<void>(`${this.baseUrl}/${pharmacieId}/stocks/${stockId}`)
        .pipe(
          catchError((error: HttpErrorResponse) =>
            throwError(() => new Error(this.toErrorMessage(error, 'Impossible de supprimer le médicament.')))
          )
        );
    });
  }

  // Convertit le formulaire UI en payload backend de creation.
  private toCreateRequestDto(payload: StockFormValue): StockCreateRequestDto {
    return {
      nomCommercial: payload.name.trim(),
      dci: payload.dci.trim(),
      dosage: payload.dosage.trim(),
      dosageUnit: this.normalizeDosageUnit(payload.dosageUnit),
      forme: this.toBackendForme(payload.forme),
      laboratoire: payload.laboratoire.trim(),
      quantite: Math.max(0, Number(payload.quantity) || 0),
      prixVente: Math.max(0, Number(payload.price) || 0),
      seuilAlerte: Math.max(0, Number(payload.threshold) || 0),
    };
  }

  // Convertit le formulaire UI en payload backend de mise a jour complete.
  private toUpdateRequestDto(payload: StockFormValue): StockUpdateRequestDto {
    return {
      nomCommercial: payload.name.trim(),
      dci: payload.dci.trim(),
      dosage: payload.dosage.trim(),
      dosageUnit: this.normalizeDosageUnit(payload.dosageUnit),
      forme: this.toBackendForme(payload.forme),
      laboratoire: payload.laboratoire.trim(),
      quantite: Math.max(0, Number(payload.quantity) || 0),
      prixVente: Math.max(0, Number(payload.price) || 0),
      seuilAlerte: Math.max(0, Number(payload.threshold) || 0),
    };
  }

  // Convertit la reponse backend en modele UI.
  private toStockAlertItem(response: StockResponseDto): StockAlertItem {
    return {
      id: String(response.stockId),
      medicamentId: String(response.medicamentId),
      pharmacieId: String(response.pharmacieId),
      name: response.nomCommercial,
      dci: response.dci,
      dosage: this.formatDosage(response.dosage, response.dosageUnit),
      dosageAmount: response.dosage,
      dosageUnit: response.dosageUnit,
      forme: this.toFrontendForme(response.forme),
      laboratoire: response.laboratoire,
      quantity: response.quantite,
      threshold: response.seuilAlerte,
      price: Number(response.prixVente),
      stockLevel: this.computeStockLevel(response.quantite, response.seuilAlerte),
      updatedAt: response.dateMaj,
    };
  }

  // Calcule le niveau de stock pour l affichage UI.
  private computeStockLevel(quantity: number, threshold: number): StockLevel {
    if (quantity === 0) {
      return 'rupture';
    }

    if (quantity < threshold) {
      return 'faible';
    }

    return 'disponible';
  }

  // Normalise l unite de dosage envoyee au backend.
  private normalizeDosageUnit(value: string): string {
    const normalized = value.trim();

    if (!normalized) {
      throw new Error('L unite de dosage est obligatoire.');
    }

    if (!STOCK_DOSAGE_UNIT_OPTIONS.includes(normalized as (typeof STOCK_DOSAGE_UNIT_OPTIONS)[number])) {
      throw new Error('L unite de dosage saisie est invalide.');
    }

    return normalized;
  }

  // Retourne l identifiant de la pharmacie connectee.
  private getRequiredPharmacyId(): number {
    const pharmacyId = this.authStorage.getCurrentUser()?.pharmacyId;

    if (pharmacyId == null) {
      throw new Error('Aucune pharmacie n est rattachee au compte connecte.');
    }

    return pharmacyId;
  }

  // Convertit une forme libre UI vers l enum backend.
  private toBackendForme(value: string): BackendFormeGalenique {
    const normalized = this.normalizeText(value);

    const mapping: Record<string, BackendFormeGalenique> = {
      COMPRIME: 'COMPRIME',
      CAPSULE: 'GELULE',
      GELULE: 'GELULE',
      POUDRE: 'POUDRE',
      SIROP: 'SIROP',
      INJECTABLE: 'INJECTABLE',
      POMMADE: 'POMMADE',
      SUPPOSITOIRE: 'SUPPOSITOIRE',
    };

    const forme = mapping[normalized];

    if (!forme) {
      throw new Error('La forme galenique saisie est invalide.');
    }

    return forme;
  }

  // Convertit l enum backend en libelle UI.
  private toFrontendForme(value: BackendFormeGalenique): string {
    const mapping: Record<BackendFormeGalenique, string> = {
      COMPRIME: 'Comprime',
      GELULE: 'Capsule',
      POUDRE: 'Poudre',
      SIROP: 'Sirop',
      INJECTABLE: 'Injectable',
      POMMADE: 'Pommade',
      SUPPOSITOIRE: 'Suppositoire',
    };

    return mapping[value];
  }

  // Construit le dosage lisible a partir de la valeur et de l unite.
  private formatDosage(amount: string, unit: string): string {
    const normalizedAmount = amount?.trim() ?? '';
    const normalizedUnit = unit?.trim() ?? '';

    if (!normalizedAmount && !normalizedUnit) {
      return '';
    }

    if (!normalizedAmount) {
      return normalizedUnit;
    }

    if (!normalizedUnit) {
      return normalizedAmount;
    }

    return `${normalizedAmount} ${normalizedUnit}`;
  }

  // Normalise une valeur texte pour les comparaisons internes.
  private normalizeText(value: string): string {
    return value
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase();
  }

  // Convertit une erreur HTTP en message exploitable par l interface.
  private toErrorMessage(error: HttpErrorResponse, fallback: string): string {
    if (error.status === 0) {
      return 'Impossible de joindre le serveur.';
    }

    const backendError = error.error as { message?: string } | string | null;
    const technicalDeleteConflict =
      'Row was updated or deleted by another transaction (or unsaved-value mapping was incorrect)';

    if (typeof backendError === 'string' && backendError.trim().length > 0) {
      return backendError.includes(technicalDeleteConflict)
        ? 'Ce médicament a déjà été supprimé ou n est plus disponible.'
        : backendError;
    }

    if (
      backendError &&
      typeof backendError === 'object' &&
      backendError.message &&
      backendError.message.trim().length > 0
    ) {
      return backendError.message.includes(technicalDeleteConflict)
        ? 'Ce médicament a déjà été supprimé ou n est plus disponible.'
        : backendError.message;
    }

    return fallback;
  }
}
