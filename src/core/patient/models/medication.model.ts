export interface Medication {
  readonly id: string;
  readonly name: string;
  readonly dci: string;
  readonly dosage: string;
  readonly form: string;
  readonly generic: boolean;
  readonly genericOf?: string;
  readonly price?: string;
  // Ce champ contient tous les IDs equivalents relies a la meme carte.
  readonly equivalentIds?: ReadonlyArray<string>;
}
