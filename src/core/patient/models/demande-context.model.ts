export type DemandeContextSource = 'search' | 'search-results' | 'scan';

export interface DemandeContext {
  readonly nom: string;
  readonly medicamentId?: number;
  readonly nomMedicamentLibre?: string;
  readonly formePharmaceutique?: string;
  readonly dose?: string;
  readonly unite?: string;
  readonly source: DemandeContextSource;
}
