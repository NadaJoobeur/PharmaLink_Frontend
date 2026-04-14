import { SystemRule } from '../models/system-rule.model';

export type SystemRuleKey = 'r1' | 'r2' | 'r3';

export const DEFAULT_SYSTEM_RULES: ReadonlyArray<SystemRule> = [
  {
    id: 'r1',
    label: 'Rayon maximal de recherche',
    description: 'Distance maximale pour la recherche de pharmacies par les patients',
    value: 50,
    unit: 'km'
  },
  {
    id: 'r2',
    label: 'Rayon minimal de recherche',
    description: 'Distance minimale pour la recherche de pharmacies par les patients',
    value: 1,
    unit: 'km'
  },
  {
    id: 'r3',
    label: 'Limite de résultats de recherche',
    description: 'Nombre maximal de pharmacies affichées dans les résultats de recherche',
    value: 20,
    unit: 'résultats'
  }
];
