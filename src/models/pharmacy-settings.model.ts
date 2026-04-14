export type UserRole = 'pharmacien' | 'assistant';

export interface PharmacySettings {
  readonly id:             string;
  readonly name:           string;
  readonly description:    string;
  readonly phone:          string;
  readonly email:          string;
  readonly buildingNumber: string;
  readonly street:         string;
  readonly city:           string;
  readonly postalCode:     string;
  readonly pays:           string;
  readonly openingHours:   string;
}

export type PharmacySettingsPayload = Omit<PharmacySettings, 'id'>;

