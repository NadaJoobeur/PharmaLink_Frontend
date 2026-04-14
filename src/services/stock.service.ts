import { Injectable, inject } from '@angular/core';
import { Observable, delay, map, of, throwError } from 'rxjs';

import { MedFormValue } from '../models/med-form.model';
import { StockAlertItem, StockLevel } from '../models/stock-alerts.model';
import { MOCK_MEDICATIONS, StockMedicationMock } from '../mock-data/pharmacy-stock.mock';

@Injectable({ providedIn: 'root' })
export class StockService {
  /**
   * Plus tard :
   * private readonly http = inject(HttpClient);
   */
 
  /**
   * Source mock locale.
   * On garde les données brutes sans stockLevel.
   */
  private items: StockMedicationMock[] = structuredClone(MOCK_MEDICATIONS);

  getAll(): Observable<StockAlertItem[]> {
    return of(this.items).pipe(
      delay(250),
      map((items) => items.map((item) => this.toStockAlertItem(item)))
    );
  }

  getById(id: string): Observable<StockAlertItem> {
    return of(this.items).pipe(
      delay(150),
      map((items) => {
        const found = items.find((item) => item.id === id);

        if (!found) {
          throw new Error(`Médicament introuvable avec l'id "${id}"`);
        }

        return this.toStockAlertItem(found);
      })
    );
  }

  create(payload: MedFormValue): Observable<StockAlertItem> {
    const newItem: StockMedicationMock = {
      id: this.generateId(),
      ...this.normalizePayload(payload),
    };

    this.items = [...this.items, newItem];

    return of(this.toStockAlertItem(newItem)).pipe(delay(200));
  }

  update(id: string, payload: MedFormValue): Observable<StockAlertItem> {
    const index = this.items.findIndex((item) => item.id === id);

    if (index === -1) {
      return throwError(() => new Error(`Impossible de modifier : médicament "${id}" introuvable.`));
    }

    const updatedItem: StockMedicationMock = {
      ...this.items[index],
      ...this.normalizePayload(payload),
      id,
    };

    this.items = this.items.map((item) => (item.id === id ? updatedItem : item));

    return of(this.toStockAlertItem(updatedItem)).pipe(delay(200));
  }

  delete(id: string): Observable<void> {
    const exists = this.items.some((item) => item.id === id);

    if (!exists) {
      return throwError(() => new Error(`Impossible de supprimer : médicament "${id}" introuvable.`));
    }

    this.items = this.items.filter((item) => item.id !== id);

    return of(void 0).pipe(delay(150));
  }

  /**
   * Transformation mock -> modèle UI
   * Ici on injecte stockLevel calculé automatiquement.
   */
  private toStockAlertItem(item: StockMedicationMock): StockAlertItem {
    return {
      ...item,
      stockLevel: this.computeStockLevel(item.quantity, item.threshold),
    };
  }

  /**
   * Règle métier temporaire front.
   * Plus tard, cette logique pourra disparaître si le backend renvoie stockLevel.
   */
  private computeStockLevel(quantity: number, threshold: number): StockLevel {
    if (quantity === 0) {
      return 'rupture';
    }

    if (quantity < threshold) {
      return 'faible';
    }

    return 'disponible';
  }

  /**
   * Normalisation minimale pour éviter des valeurs incohérentes.
   */
  private normalizePayload(payload: MedFormValue): MedFormValue {
    return {
      name: payload.name.trim(),
      dci: payload.dci.trim(),
      dosage: payload.dosage.trim(),
      forme: payload.forme.trim(),
      laboratoire: payload.laboratoire.trim(),
      quantity: Math.max(0, Number(payload.quantity) || 0),
      threshold: Math.max(0, Number(payload.threshold) || 0),
      price: Math.max(0, Number(payload.price) || 0),
    };
  }

  private generateId(): string {
    return `med-${Date.now()}`;
  }
}
