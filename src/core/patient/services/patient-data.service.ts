import { Injectable, inject } from '@angular/core';

import { Medication } from '../models/medication.model';
import { Pharmacy } from '../models/pharmacy.model';
import { PatientRepository } from '../repositories/patient.repository';

@Injectable({ providedIn: 'root' })
export class PatientDataService {
  private readonly repository = inject(PatientRepository);

  readonly patientName = this.repository.getPatientName();
  readonly medications = this.repository.getMedications();
  readonly pharmacies = this.repository.getPharmacies();

  readonly formFilters: ReadonlyArray<{ readonly label: string; readonly value: string }> = [
    { label: 'Comprim\u00e9', value: 'COMPRIME' },
    { label: 'G\u00e9lule', value: 'GELULE' },
    { label: 'Sirop', value: 'SIROP' },
    { label: 'Injectable', value: 'INJECTABLE' },
    { label: 'Pommade', value: 'POMMADE' },
    { label: 'Suppositoire', value: 'SUPPOSITOIRE' },
    { label: 'Poudre', value: 'POUDRE' }
  ];

  readonly dosageUnits: ReadonlyArray<string> = ['mg', '\u00b5g', 'g', 'ml', 'UI', '%', 'mg/ml'];

  formMatches(form: string, filterForm: string): boolean {
    const normalized = this.normalize(form);
    switch (filterForm) {
      case 'COMPRIME':
        return normalized.startsWith('comprime') || normalized.startsWith('comprimes');
      case 'GELULE':
        return normalized.startsWith('gelule');
      case 'SIROP':
        return normalized.startsWith('sirop');
      case 'INJECTABLE':
        return (
          normalized.includes('injectable') ||
          normalized.includes('injection') ||
          normalized.includes('intraveineuse')
        );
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

  dosageMatches(medDosage: string, amount: string, unit: string): boolean {
    if (!amount.trim()) {
      return true;
    }

    const needle = `${amount.trim()}${unit}`.toLowerCase();
    return medDosage.toLowerCase().includes(needle);
  }

  searchMedications(
    query: string,
    selectedForm: string,
    dosageAmount: string,
    dosageUnit: string
  ): ReadonlyArray<Medication> {
    const normalizedQuery = query.toLowerCase().trim();

    return this.medications.filter((medication) => {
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

  searchSuggestions(query: string): ReadonlyArray<string> {
    if (query.trim().length < 2) {
      return [];
    }

    const normalizedQuery = query.toLowerCase();
    return this.medications
      .map((medication) => medication.name)
      .filter((name) => {
        const lowerName = name.toLowerCase();
        return lowerName.startsWith(normalizedQuery.slice(0, 3)) && !lowerName.includes(normalizedQuery);
      })
      .slice(0, 3);
  }

  getMedicationById(id: string): Medication | undefined {
    return this.medications.find((medication) => medication.id === id);
  }

  getPharmacyById(id: string): Pharmacy | undefined {
    return this.pharmacies.find((pharmacy) => pharmacy.id === id);
  }

  private normalize(value: string): string {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
}
