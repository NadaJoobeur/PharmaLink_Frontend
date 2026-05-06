export interface PatientSystemRules {
  readonly minRayonKm: number;
  readonly maxRayonKm: number;
  readonly limiteResultatsPharmacies: number;
}

export const DEFAULT_PATIENT_SYSTEM_RULES: PatientSystemRules = {
  minRayonKm: 1,
  maxRayonKm: 50,
  limiteResultatsPharmacies: 20
};
