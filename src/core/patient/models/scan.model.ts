export type ScanStep = 'capture' | 'crop' | 'confirm' | 'extract' | 'validate';

export interface ScanResult {
  readonly id: string;
  readonly name: string;
  readonly matched: boolean;
  readonly medicationId: string;
}
