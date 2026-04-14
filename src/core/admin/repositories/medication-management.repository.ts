import { Injectable } from '@angular/core';
import { Observable, delay, map, of, throwError } from 'rxjs';

import { ADMIN_MEDICATION_DATA, ADMIN_PHARMACY_OPTIONS } from '../data/admin-operations-mock.data';
import {
  AdminMedication,
  AdminMedicationPayload,
  AdminMedicationPharmacyOption,
  AdminMedicationStockLevel
} from '../models/medication-management.model';

@Injectable({ providedIn: 'root' })
export class MedicationManagementRepository {
  private medications: ReadonlyArray<AdminMedication> = structuredClone(ADMIN_MEDICATION_DATA);
  private readonly pharmacies: ReadonlyArray<AdminMedicationPharmacyOption> = structuredClone(ADMIN_PHARMACY_OPTIONS);

  getAll(): Observable<ReadonlyArray<AdminMedication>> {
    return of(structuredClone(this.medications)).pipe(delay(200));
  }

  getPharmacies(): Observable<ReadonlyArray<AdminMedicationPharmacyOption>> {
    return of(structuredClone(this.pharmacies)).pipe(delay(120));
  }

  create(payload: AdminMedicationPayload): Observable<AdminMedication> {
    const normalizedPayload = this.normalizePayload(payload);
    const pharmacy = this.pharmacies.find((item) => item.id === normalizedPayload.pharmacyId);

    if (!pharmacy) {
      return throwError(() => new Error('Pharmacie introuvable pour la creation du medicament.'));
    }

    const createdMedication: AdminMedication = {
      id: `adm-med-${Date.now()}`,
      pharmacyId: pharmacy.id,
      pharmacyName: pharmacy.name,
      pharmacyCity: pharmacy.city,
      name: normalizedPayload.name,
      dci: normalizedPayload.dci,
      dosage: normalizedPayload.dosage,
      forme: normalizedPayload.forme,
      laboratoire: normalizedPayload.laboratoire,
      quantity: normalizedPayload.quantity,
      threshold: normalizedPayload.threshold,
      price: normalizedPayload.price,
      stockLevel: this.computeStockLevel(normalizedPayload.quantity, normalizedPayload.threshold),
      updatedAt: new Date().toISOString()
    };

    this.medications = [...this.medications, createdMedication];

    return of(structuredClone(createdMedication)).pipe(delay(200));
  }

  update(id: string, payload: AdminMedicationPayload): Observable<AdminMedication> {
    const currentMedication = this.medications.find((item) => item.id === id);

    if (!currentMedication) {
      return throwError(() => new Error(`Medicament introuvable: ${id}`));
    }

    const normalizedPayload = this.normalizePayload(payload);
    const pharmacy = this.pharmacies.find((item) => item.id === normalizedPayload.pharmacyId);

    if (!pharmacy) {
      return throwError(() => new Error('Pharmacie introuvable pour la mise a jour du medicament.'));
    }

    const updatedMedication: AdminMedication = {
      ...currentMedication,
      pharmacyId: pharmacy.id,
      pharmacyName: pharmacy.name,
      pharmacyCity: pharmacy.city,
      name: normalizedPayload.name,
      dci: normalizedPayload.dci,
      dosage: normalizedPayload.dosage,
      forme: normalizedPayload.forme,
      laboratoire: normalizedPayload.laboratoire,
      quantity: normalizedPayload.quantity,
      threshold: normalizedPayload.threshold,
      price: normalizedPayload.price,
      stockLevel: this.computeStockLevel(normalizedPayload.quantity, normalizedPayload.threshold),
      updatedAt: new Date().toISOString()
    };

    this.medications = this.medications.map((item) => (item.id === id ? updatedMedication : item));

    return of(structuredClone(updatedMedication)).pipe(delay(200));
  }

  delete(id: string): Observable<void> {
    return of(this.medications).pipe(
      delay(140),
      map((medications) => {
        const hasTarget = medications.some((item) => item.id === id);

        if (!hasTarget) {
          throw new Error(`Medicament introuvable: ${id}`);
        }

        this.medications = medications.filter((item) => item.id !== id);
      })
    );
  }

  private normalizePayload(payload: AdminMedicationPayload): AdminMedicationPayload {
    return {
      pharmacyId: payload.pharmacyId,
      name: payload.name.trim(),
      dci: payload.dci.trim(),
      dosage: payload.dosage.trim(),
      forme: payload.forme.trim(),
      laboratoire: payload.laboratoire.trim(),
      quantity: Math.max(0, Number(payload.quantity) || 0),
      threshold: Math.max(0, Number(payload.threshold) || 0),
      price: Math.max(0, Number(payload.price) || 0)
    };
  }

  private computeStockLevel(quantity: number, threshold: number): AdminMedicationStockLevel {
    if (quantity <= 0) {
      return 'rupture';
    }

    if (quantity < threshold) {
      return 'faible';
    }

    return 'disponible';
  }
}
