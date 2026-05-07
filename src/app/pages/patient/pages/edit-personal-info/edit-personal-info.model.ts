import { FormControl } from '@angular/forms';

export type SaveState = 'idle' | 'saving' | 'success' | 'error';
export type PasswordField = 'currentPassword' | 'newPassword' | 'confirmPassword';

export interface PasswordVisibilityState {
  readonly currentPassword: boolean;
  readonly newPassword: boolean;
  readonly confirmPassword: boolean;
}

export interface PasswordStrength {
  readonly level: 'Faible' | 'Moyen' | 'Fort';
  readonly color: string;
  readonly width: string;
}

export interface EditPersonalInfoFormValue {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phone: string;
  readonly birthDate: string;
  readonly buildingNumber: string;
  readonly street: string;
  readonly city: string;
  readonly postalCode: string;
  readonly currentPassword: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}

export interface EditPersonalInfoFormControls {
  readonly firstName: FormControl<string>;
  readonly lastName: FormControl<string>;
  readonly email: FormControl<string>;
  readonly phone: FormControl<string>;
  readonly birthDate: FormControl<string>;
  readonly buildingNumber: FormControl<string>;
  readonly street: FormControl<string>;
  readonly city: FormControl<string>;
  readonly postalCode: FormControl<string>;
  readonly currentPassword: FormControl<string>;
  readonly newPassword: FormControl<string>;
  readonly confirmPassword: FormControl<string>;
}

export const EDIT_PERSONAL_INFO_DEFAULTS: EditPersonalInfoFormValue = {
  firstName: '',
  lastName: '',
  email: 'sarah.benali@email.com',
  phone: '+33 6 12 34 56 78',
  birthDate: '1990-03-15',
  buildingNumber: '',
  street: 'Rue de Marseille',
  city: 'Tunis',
  postalCode: '1000',
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
};

export const PASSWORD_MOCK_CURRENT = 'password123';

export const PASSWORD_VISIBILITY_DEFAULTS: PasswordVisibilityState = {
  currentPassword: false,
  newPassword: false,
  confirmPassword: false
};
