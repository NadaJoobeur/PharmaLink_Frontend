export type PatientRegisterAsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface PatientRegistration {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  buildingNumber: string;
  street: string;
  city: string;
  postalCode: string;
  latitude: number;
  longitude: number;
}

export interface PatientRegisterRequestDto {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  buildingNumber: string;
  street: string;
  city: string;
  postalCode: string;
  latitude: number;
  longitude: number;
}


export interface MessageResponseDto {
  message: string;
}

export interface ApiErrorResponseDto {
  error?: string;
  status?: number;
  timestamp?: string;
  message?: string;
}
