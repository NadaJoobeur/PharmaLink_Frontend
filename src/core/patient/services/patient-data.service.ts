import { Injectable } from '@angular/core';

import { Medication } from '../models/medication.model';

@Injectable({ providedIn: 'root' })
export class PatientDataService {
  readonly formFilters: ReadonlyArray<{ readonly label: string; readonly value: string }> = [
    { label: 'Comprime', value: 'COMPRIME' },
    { label: 'Gelule', value: 'GELULE' },
    { label: 'Sirop', value: 'SIROP' },
    { label: 'Injectable', value: 'INJECTABLE' },
    { label: 'Pommade', value: 'POMMADE' },
    { label: 'Suppositoire', value: 'SUPPOSITOIRE' },
    { label: 'Poudre', value: 'POUDRE' }
  ];

  readonly dosageUnits: ReadonlyArray<string> = ['mg', 'µg', 'g', 'ml', 'UI', '%', 'mg/ml'];

  searchMedications(
    medications: ReadonlyArray<Medication>,
    query: string,
    selectedForm: string,
    dosageAmount: string,
    dosageUnit: string
  ): ReadonlyArray<Medication> {
    const normalizedQuery = query.toLowerCase().trim();

    return medications.filter((medication) => {
      const matchesQuery =
        !normalizedQuery ||
        medication.name.toLowerCase().includes(normalizedQuery) ||
        medication.dci.toLowerCase().includes(normalizedQuery) ||
        medication.dosage.toLowerCase().includes(normalizedQuery);

      const matchesForm = !selectedForm || this.formMatches(medication.form, selectedForm);
      const matchesDosage = this.dosageMatches(medication.dosage, dosageAmount, dosageUnit);

      return matchesQuery && matchesForm && matchesDosage;
    });
  }

  searchSuggestions(medications: ReadonlyArray<Medication>, query: string): ReadonlyArray<string> {
    if (query.trim().length < 2) {
      return [];
    }

    const normalizedQuery = query.toLowerCase();

    return medications
      .map((medication) => medication.name)
      .filter((name) => {
        const lowerName = name.toLowerCase();
        return lowerName.startsWith(normalizedQuery.slice(0, 3)) && !lowerName.includes(normalizedQuery);
      })
      .slice(0, 3);
  }

  private formMatches(form: string, filterForm: string): boolean {
    const normalized = this.normalize(form);

    switch (filterForm) {
      case 'COMPRIME':
        return normalized.startsWith('comprime');
      case 'GELULE':
        return normalized.startsWith('gelule');
      case 'SIROP':
        return normalized.startsWith('sirop');
      case 'INJECTABLE':
        return normalized.includes('injectable') || normalized.includes('injection');
      case 'POMMADE':
        return normalized.startsWith('pommade');
      case 'SUPPOSITOIRE':
        return normalized.startsWith('suppositoire');
      case 'POUDRE':
        return normalized.startsWith('poudre');
      default:
        return true;
    }
  }

  private dosageMatches(medicationDosage: string, amount: string, unit: string): boolean {
    if (!amount.trim()) {
      return true;
    }

    const needle = this.normalizeDosageUnit(`${amount.trim()}${unit}`);
    return this.normalizeDosageUnit(medicationDosage).includes(needle);
  }

  private normalize(value: string): string {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  private normalizeDosageUnit(value: string): string {
    return value.toLowerCase().replaceAll('µg', 'ug');
  }
}
