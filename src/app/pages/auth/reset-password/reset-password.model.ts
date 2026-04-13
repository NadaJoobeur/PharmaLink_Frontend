export type ResetPasswordAsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ResetPasswordPayload {
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordCommand extends ResetPasswordPayload {
  token: string;
}

export interface ResetPasswordRequestDto {
  token: string;
  newPassword: string;
  confirmPassword: string;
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
