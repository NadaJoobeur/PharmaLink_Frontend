// totp-verify-request.model.ts
export interface TotpVerifyRequest {
  tempToken: string;
  totpCode: number;
}
