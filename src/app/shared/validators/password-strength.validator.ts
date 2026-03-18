import { AbstractControl, ValidationErrors } from '@angular/forms';

export interface PasswordRulesState {
  minLength: boolean;
  uppercase: boolean;
  lowercase: boolean;
  number: boolean;
  specialChar: boolean;
}

const SPECIAL_CHAR_PATTERN = /[@$!%*?&._\-#]/;

export function getPasswordRulesState(value: string): PasswordRulesState {
  return {
    minLength: value.length >= 8,
    uppercase: /[A-Z]/.test(value),
    lowercase: /[a-z]/.test(value),
    number: /\d/.test(value),
    specialChar: SPECIAL_CHAR_PATTERN.test(value),
  };
}

export function passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
  const value: string = control.value || '';

  if (!value) {
    return null;
  }

  const rules = getPasswordRulesState(value);
  const errors: ValidationErrors = {};

  if (!rules.minLength) {
    errors['minLength'] = true;
  }
  if (!rules.uppercase) {
    errors['uppercase'] = true;
  }
  if (!rules.lowercase) {
    errors['lowercase'] = true;
  }
  if (!rules.number) {
    errors['number'] = true;
  }
  if (!rules.specialChar) {
    errors['specialChar'] = true;
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

export function hasPasswordStrengthErrors(errors: ValidationErrors | null | undefined): boolean {
  if (!errors) {
    return false;
  }

  return !!(
    errors['minLength'] ||
    errors['uppercase'] ||
    errors['lowercase'] ||
    errors['number'] ||
    errors['specialChar']
  );
}
