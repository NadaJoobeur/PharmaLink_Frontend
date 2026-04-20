export type AdminUserCreationType =
  | 'ADMIN'
  | 'PATIENT'
  | 'ASSISTANT'
  | 'NEW_PHARMACY_PHARMACIEN'
  | 'EXISTING_PHARMACY_PHARMACIEN';

export interface AdminUserCreationTypeOption {
  readonly value: AdminUserCreationType;
  readonly label: string;
  readonly title: string;
  readonly description: string;
  readonly endpoint: string;
  readonly adminInputs: ReadonlyArray<string>;
  readonly nextSteps: ReadonlyArray<string>;
}

export const ADMIN_USER_CREATION_TYPE_OPTIONS: ReadonlyArray<AdminUserCreationTypeOption> = [
  {
    value: 'ADMIN',
    label: 'Admin',
    title: 'Administrateur',
    description: 'Creation rapide d un administrateur avec acces au flux TOTP.',
    endpoint: 'POST /api/admin/users/admins',
    adminInputs: [
      'Prenom',
      'Nom',
      'Email',
      'Telephone',
      'Mot de passe manuel ou genere'
    ],
    nextSteps: [
      'Le nouvel admin se connecte avec ses identifiants.',
      'Le setup QR code et TOTP devient obligatoire au premier login.'
    ]
  },
  {
    value: 'PATIENT',
    label: 'Patient',
    title: 'Patient',
    description: 'Creation simple d un patient avec completion de position apres connexion.',
    endpoint: 'POST /api/admin/users/patients',
    adminInputs: [
      'Prenom',
      'Nom',
      'Email',
      'Telephone',
      'Mot de passe manuel ou genere'
    ],
    nextSteps: [
      'Le patient se connecte avec ses identifiants.',
      'La position devient obligatoire avant acces a la dashboard.'
    ]
  },
  {
    value: 'ASSISTANT',
    label: 'Assistant',
    title: 'Assistant',
    description: 'Creation d un assistant rattache a une pharmacie existante avec permissions.',
    endpoint: 'POST /api/admin/users/assistants',
    adminInputs: [
      'Prenom',
      'Nom',
      'Email',
      'Telephone',
      'Pharmacie',
      'Permissions',
      'Mot de passe manuel ou genere'
    ],
    nextSteps: [
      'L assistant se connecte avec ses identifiants.',
      'Il accede a la pharmacie deja associee dans le systeme.'
    ]
  },
  {
    value: 'NEW_PHARMACY_PHARMACIEN',
    label: 'Nouvelle pharmacie',
    title: 'Nouvelle pharmacie + Pharmacien',
    description: 'Creation d une pharmacie admin-validee avec son pharmacien principal actif.',
    endpoint: 'POST /api/admin/users/pharmaciens/new-pharmacy',
    adminInputs: [
      'Nom de la pharmacie',
      'Prenom du pharmacien',
      'Nom du pharmacien',
      'Email',
      'Telephone',
      'Mot de passe manuel ou genere'
    ],
    nextSteps: [
      'Le pharmacien se connecte avec ses identifiants.',
      'Il complete ensuite les informations detaillees de la pharmacie avant dashboard.'
    ]
  },
  {
    value: 'EXISTING_PHARMACY_PHARMACIEN',
    label: 'Pharmacien',
    title: 'Pharmacien pour pharmacie existante',
    description: 'Affectation d un pharmacien a une pharmacie existante avec remplacement metier si necessaire.',
    endpoint: 'POST /api/admin/users/pharmacies/{id}/pharmaciens',
    adminInputs: [
      'Pharmacie existante',
      'Prenom du pharmacien',
      'Nom du pharmacien',
      'Email',
      'Telephone',
      'Mot de passe manuel ou genere'
    ],
    nextSteps: [
      'Si un pharmacien actif existe deja, il sera suspendu.',
      'Le nouveau pharmacien devient le pharmacien actif principal.'
    ]
  }
];

export function getAdminUserCreationTypeOption(
  value: AdminUserCreationType
): AdminUserCreationTypeOption {
  return (
    ADMIN_USER_CREATION_TYPE_OPTIONS.find((option) => option.value === value) ??
    ADMIN_USER_CREATION_TYPE_OPTIONS[0]
  );
}
