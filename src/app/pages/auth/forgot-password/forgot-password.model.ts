export type ForgotPasswordAsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ForgotPasswordCommand {
  email: string;
}

export interface ForgotPasswordRequestDto {
  email: string;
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
