import { Injectable } from '@angular/core';

import { Medication } from '../models/medication.model';

type RankedSuggestion = {
  readonly value: string;
  readonly score: number;
};

@Injectable({ providedIn: 'root' })
// Ce service centralise les filtres et suggestions locales de recherche patient.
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

  readonly dosageUnits: ReadonlyArray<string> = ['mg', 'Âµg', 'g', 'ml', 'UI', '%', 'mg/ml'];

  // Cette methode filtre localement les medicaments selon le texte et les filtres actifs.
  searchMedications(
    medications: ReadonlyArray<Medication>,
    query: string,
    selectedForm: string,
    dosageAmount: string,
    dosageUnit: string
  ): ReadonlyArray<Medication> {
    const normalizedQuery = this.normalize(query);

    return medications.filter((medication) => {
      const matchesQuery =
        !normalizedQuery ||
        this.normalize(medication.name).includes(normalizedQuery) ||
        this.normalize(medication.dci).includes(normalizedQuery) ||
        this.normalize(medication.dosage).includes(normalizedQuery);

      const matchesForm = !selectedForm || this.formMatches(medication.form, selectedForm);
      const matchesDosage = this.dosageMatches(medication.dosage, dosageAmount, dosageUnit);

      return matchesQuery && matchesForm && matchesDosage;
    });
  }

  // Cette methode retourne les meilleures suggestions locales depuis le catalogue charge.
  searchSuggestions(medications: ReadonlyArray<Medication>, query: string): ReadonlyArray<string> {
    const normalizedQuery = this.normalize(query);

    if (normalizedQuery.length < 2) {
      return [];
    }

    const candidates = new Map<string, number>();

    for (const medication of medications) {
      this.collectSuggestion(candidates, medication.name, normalizedQuery);
      this.collectSuggestion(candidates, medication.dci, normalizedQuery);
    }

    return [...candidates.entries()]
      .map(([value, score]) => ({ value, score }))
      .sort((left, right) => {
        if (left.score !== right.score) {
          return right.score - left.score;
        }

        return left.value.localeCompare(right.value, 'fr', { sensitivity: 'base' });
      })
      .slice(0, 5)
      .map((item) => item.value);
  }

  // Cette methode ajoute une suggestion candidate si son score est suffisant.
  private collectSuggestion(
    suggestions: Map<string, number>,
    rawValue: string | undefined,
    normalizedQuery: string
  ): void {
    const value = rawValue?.trim();

    if (!value) {
      return;
    }

    const normalizedValue = this.normalize(value);

    if (!normalizedValue || normalizedValue === normalizedQuery) {
      return;
    }

    const score = this.scoreSuggestion(normalizedQuery, normalizedValue);

    if (score <= 0) {
      return;
    }

    const previous = suggestions.get(value);

    if (previous == null || score > previous) {
      suggestions.set(value, score);
    }
  }

  // Cette methode calcule un score deterministe pour une suggestion texte.
  private scoreSuggestion(normalizedQuery: string, normalizedCandidate: string): number {
    const compactQuery = this.compact(normalizedQuery);
    const compactCandidate = this.compact(normalizedCandidate);

    if (normalizedCandidate.startsWith(normalizedQuery) || compactCandidate.startsWith(compactQuery)) {
      return 100;
    }

    if (normalizedCandidate.includes(normalizedQuery) || compactCandidate.includes(compactQuery)) {
      return 85;
    }

    if (this.matchesAnyTokenPrefix(normalizedQuery, normalizedCandidate)) {
      return 75;
    }

    if (compactQuery.length < 4 || compactCandidate.length < 4) {
      return 0;
    }

    const distance = this.levenshteinDistance(compactQuery, compactCandidate);
    const similarity = 1 - distance / Math.max(compactQuery.length, compactCandidate.length);

    if (distance <= 1) {
      return 65;
    }

    if (distance === 2 && similarity >= 0.72) {
      return 55;
    }

    if (similarity >= 0.82) {
      return 45;
    }

    return 0;
  }

  // Cette methode compare la requete aux tokens d un nom ou d une DCI.
  private matchesAnyTokenPrefix(normalizedQuery: string, normalizedCandidate: string): boolean {
    return normalizedCandidate.split(' ').some((token) => token.startsWith(normalizedQuery));
  }

  // Cette methode compare les formes pharmaceutiques de maniere souple.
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

  // Cette methode compare le dosage saisi avec le dosage affiche.
  private dosageMatches(medicationDosage: string, amount: string, unit: string): boolean {
    if (!amount.trim()) {
      return true;
    }

    const needle = this.normalizeDosageUnit(`${amount.trim()}${unit}`);
    return this.normalizeDosageUnit(medicationDosage).includes(needle);
  }

  // Cette methode normalise accents, casse et ponctuation pour la recherche.
  private normalize(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/Âµ/g, 'u')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  // Cette methode compacte le texte pour comparer les variantes sans espaces.
  private compact(value: string): string {
    return this.normalize(value).replace(/\s+/g, '');
  }

  // Cette methode normalise le texte dosage pour les comparaisons front.
  private normalizeDosageUnit(value: string): string {
    return value.toLowerCase().replaceAll('Âµg', 'ug');
  }

  // Cette methode calcule une distance de Levenshtein simple sans dependance externe.
  private levenshteinDistance(left: string, right: string): number {
    const rows = left.length + 1;
    const cols = right.length + 1;
    const matrix = Array.from({ length: rows }, () => Array<number>(cols).fill(0));

    for (let row = 0; row < rows; row += 1) {
      matrix[row][0] = row;
    }

    for (let col = 0; col < cols; col += 1) {
      matrix[0][col] = col;
    }

    for (let row = 1; row < rows; row += 1) {
      for (let col = 1; col < cols; col += 1) {
        const cost = left[row - 1] === right[col - 1] ? 0 : 1;

        matrix[row][col] = Math.min(
          matrix[row - 1][col] + 1,
          matrix[row][col - 1] + 1,
          matrix[row - 1][col - 1] + cost
        );
      }
    }

    return matrix[left.length][right.length];
  }
}
