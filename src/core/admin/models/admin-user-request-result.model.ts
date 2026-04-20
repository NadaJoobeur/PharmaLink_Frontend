// Transporte un resultat frontend avec donnees et message d erreur eventuel.
export interface AdminUserRequestResult<T> {
  readonly data: T | null;
  readonly error: string | null;
  readonly details: Readonly<Record<string, string>> | null;
}
