import { CityStatPoint, MonthlyStatPoint, ReservationStatPoint, ReservationStatusDistribution, TopMedication } from '../models/statistics.model';
import { Pharmacy } from '../models/pharmacy.model';
import { SystemRule } from '../models/system-rule.model';
import { AppUser } from '../models/user.model';

const isoHoursAgo = (hours: number): string => new Date(Date.now() - hours * 3_600_000).toISOString();
export const PHARMACY_DATA: Pharmacy[] = [
  {
    id: 'ph-1',
    name: 'Pharmacie Centrale',
    owner: 'Yassine Trabelsi',
    city: 'Tunis',
    phone: '71-000111',
    email: 'centrale@pharmalink.tn',
    address: '12 Avenue Habib Bourguiba',
    openingHours: '08:00 - 22:00',
    documentsCount: 2,
    createdAt: '2026-01-12',
    updatedAt: '2026-01-15',
    activationLinkSentAt: '2026-01-15T10:00:00',
    invitationExpiree: false,
    refusalReason: null,
    status: 'ACTIVE',
    ownerActivationStatus: 'ACTIF'
  },
  {
    id: 'ph-2',
    name: 'Pharmacie Palmier',
    owner: 'Samira Ben Amor',
    city: 'Sfax',
    phone: '74-111222',
    email: 'palmier@pharmalink.tn',
    address: '77 Avenue Hedi Chaker',
    openingHours: '09:00 - 20:00',
    documentsCount: 1,
    createdAt: isoHoursAgo(42),
    updatedAt: null,
    activationLinkSentAt: null,
    invitationExpiree: false,
    refusalReason: null,
    status: 'EN_ATTENTE',
    ownerActivationStatus: 'EN_ATTENTE_ACTIVATION'
  },
  {
    id: 'ph-3',
    name: 'Pharmacie Atlas',
    owner: 'Hichem Jlassi',
    city: 'Sousse',
    phone: '73-111333',
    email: 'atlas@pharmalink.tn',
    address: '5 Rue de la Republique',
    openingHours: '08:30 - 21:30',
    documentsCount: 2,
    createdAt: '2026-02-18',
    updatedAt: '2026-02-20',
    activationLinkSentAt: '2026-02-20T09:30:00',
    invitationExpiree: true,
    refusalReason: null,
    status: 'APPROUVEE',
    ownerActivationStatus: 'EN_ATTENTE_ACTIVATION'
  },
  {
    id: 'ph-4',
    name: 'Pharmacie Medina',
    owner: 'Rachid Gharbi',
    city: 'Nabeul',
    phone: '72-444555',
    email: 'medina@pharmalink.tn',
    address: '15 Avenue Mongi Slim',
    openingHours: '08:00 - 21:00',
    documentsCount: 1,
    createdAt: '2026-01-22',
    updatedAt: '2026-01-24',
    activationLinkSentAt: null,
    invitationExpiree: false,
    refusalReason: 'Les documents fournis sont illisibles ou incomplets.',
    status: 'REFUSEE',
    ownerActivationStatus: null
  },
  {
    id: 'ph-5',
    name: 'Pharmacie El Amal',
    owner: 'Kamel Riahi',
    city: 'Bizerte',
    phone: '72-556677',
    email: 'elamal@pharmalink.tn',
    address: '8 Rue Farhat Hached',
    openingHours: '08:00 - 20:00',
    documentsCount: 2,
    createdAt: isoHoursAgo(29),
    updatedAt: null,
    activationLinkSentAt: null,
    invitationExpiree: false,
    refusalReason: null,
    status: 'EN_ATTENTE',
    ownerActivationStatus: 'EN_ATTENTE_ACTIVATION'
  },
  {
    id: 'ph-6',
    name: 'Pharmacie Ibn Sina',
    owner: 'Leila Toumi',
    city: 'Monastir',
    phone: '73-667788',
    email: 'ibnsina@pharmalink.tn',
    address: '22 Avenue Bourguiba',
    openingHours: '08:00 - 21:00',
    documentsCount: 1,
    createdAt: isoHoursAgo(18),
    updatedAt: null,
    activationLinkSentAt: null,
    invitationExpiree: false,
    refusalReason: null,
    status: 'EN_ATTENTE',
    ownerActivationStatus: 'EN_ATTENTE_ACTIVATION'
  },
  {
    id: 'ph-7',
    name: 'Pharmacie Carthage',
    owner: 'Walid Mejri',
    city: 'Carthage',
    phone: '71-778899',
    email: 'carthage@pharmalink.tn',
    address: '3 Rue Hannibal',
    openingHours: '09:00 - 22:00',
    documentsCount: 2,
    createdAt: isoHoursAgo(11),
    updatedAt: null,
    activationLinkSentAt: null,
    invitationExpiree: false,
    refusalReason: null,
    status: 'EN_ATTENTE',
    ownerActivationStatus: 'EN_ATTENTE_ACTIVATION'
  },
  {
    id: 'ph-8',
    name: 'Pharmacie Jasmin',
    owner: 'Sonia Haddad',
    city: 'Gabes',
    phone: '75-889900',
    email: 'jasmin@pharmalink.tn',
    address: '17 Avenue 7 Novembre',
    openingHours: '08:30 - 20:30',
    documentsCount: 1,
    createdAt: isoHoursAgo(5),
    updatedAt: null,
    activationLinkSentAt: null,
    invitationExpiree: false,
    refusalReason: null,
    status: 'EN_ATTENTE',
    ownerActivationStatus: 'EN_ATTENTE_ACTIVATION'
  },
  {
    id: 'ph-9',
    name: 'Pharmacie Marhaba',
    owner: 'Adel Kchouk',
    city: 'Kairouan',
    phone: '77-990011',
    email: 'marhaba@pharmalink.tn',
    address: '6 Rue Okba Ibn Nafaa',
    openingHours: '08:00 - 20:00',
    documentsCount: 2,
    createdAt: isoHoursAgo(23),
    updatedAt: null,
    activationLinkSentAt: null,
    invitationExpiree: false,
    refusalReason: null,
    status: 'EN_ATTENTE',
    ownerActivationStatus: 'EN_ATTENTE_ACTIVATION'
  }
];


export const USER_DATA: AppUser[] = [
  { id: 'u-1', prenom: 'Ayoub',   nom: 'Trabelsi',  email: 'ayoub.trabelsi@mail.com',   telephone: '21111111', adresse: 'Tunis',    role: 'patient',    createdAt: '2026-01-04', isActive: true  },
  { id: 'u-2', prenom: 'Laila',   nom: 'Ben Amor',  email: 'laila.benamor@mail.com',     telephone: '22111111', adresse: 'Sfax',     role: 'patient',    createdAt: '2026-02-05', isActive: true  },
  { id: 'u-3', prenom: 'Mina',    nom: 'Chaabane',  email: 'mina.chaabane@mail.com',     telephone: '23111111', adresse: 'Sousse',   role: 'pharmacien', createdAt: '2026-01-15', isActive: true  },
  { id: 'u-4', prenom: 'Nabil',   nom: 'Jlassi',    email: 'nabil.jlassi@mail.com',                             role: 'pharmacien', createdAt: '2026-02-25', isActive: false },
  { id: 'u-5', prenom: 'Salma',   nom: 'Khelifi',   email: 'salma.khelifi@mail.com',     telephone: '24111111', adresse: 'Monastir', role: 'assistant',  createdAt: '2026-03-01', isActive: true  },
  { id: 'u-6', prenom: 'Mehdi',   nom: 'Bouazizi',  email: 'mehdi.bouazizi@mail.com',    telephone: '25111111', adresse: 'Tunis',    role: 'admin',      createdAt: '2026-01-01', isActive: true  },
  { id: 'u-7', prenom: 'Hani',    nom: 'Boujemaa',  email: 'hani.boujemaa@mail.com',     telephone: '26111111', adresse: 'Bizerte',  role: 'pharmacien', createdAt: '2026-03-10', isActive: true  },
  { id: 'u-8', prenom: 'Rima',    nom: 'Dridi',     email: 'rima.dridi@mail.com',        telephone: '27111111', adresse: 'Gabès',    role: 'pharmacien', createdAt: '2026-03-18', isActive: true  },
  { id: 'u-9', prenom: 'Tarek',   nom: 'Ben Amor',  email: 'tarek.benamor@mail.com',     telephone: '28111111', adresse: 'Sfax',     role: 'assistant',  createdAt: '2026-03-22', isActive: true  },
  { id: 'u-10', prenom: 'Emna',   nom: 'Sfaxi',     email: 'emna.sfaxi@mail.com',        telephone: '29111111', adresse: 'Sousse',   role: 'assistant',  createdAt: '2026-04-01', isActive: true  },
  { id: 'u-11', prenom: 'Sami',   nom: 'Khlifi',    email: 'sami.khlifi@mail.com',       telephone: '30111111', adresse: 'Tunis',    role: 'patient',    createdAt: '2026-04-03', isActive: true  },
  { id: 'u-12', prenom: 'Ines',   nom: 'Farhat',    email: 'ines.farhat@mail.com',       telephone: '31111111', adresse: 'Nabeul',   role: 'patient',    createdAt: '2026-04-08', isActive: true  }
];

export const MONTHLY_STATS: MonthlyStatPoint[] = [
  { month: 'Oct', reservations: 130, pharmacies: 6 },
  { month: 'Nov', reservations: 165, pharmacies: 8 },
  { month: 'Dec', reservations: 220, pharmacies: 9 },
  { month: 'Jan', reservations: 248, pharmacies: 11 },
  { month: 'Fev', reservations: 290, pharmacies: 13 },
  { month: 'Mar', reservations: 320, pharmacies: 15 }
];

export const TOP_MEDICATIONS: TopMedication[] = [
  { name: 'Doliprane',    searches: 320 },
  { name: 'Amoxicilline', searches: 270 },
  { name: 'Aerius',       searches: 180 },
  { name: 'Efferalgan',   searches: 165 },
  { name: 'Smecta',       searches: 120 }
];

export const RESERVATION_WEEKLY_STATS: ReservationStatPoint[] = [
  { day: 'Lun', reservations: 68, confirmees: 51, refusees: 8 },
  { day: 'Mar', reservations: 75, confirmees: 55, refusees: 10 },
  { day: 'Mer', reservations: 66, confirmees: 49, refusees: 9 },
  { day: 'Jeu', reservations: 78, confirmees: 59, refusees: 7 },
  { day: 'Ven', reservations: 88, confirmees: 69, refusees: 6 },
  { day: 'Sam', reservations: 93, confirmees: 72, refusees: 8 },
  { day: 'Dim', reservations: 58, confirmees: 44, refusees: 7 }
];

export const RESERVATION_STATUS_DISTRIBUTION: ReservationStatusDistribution[] = [
  { name: 'Confirmées',  value: 45, color: '#16A34A' },
  { name: 'En attente',  value: 20, color: '#2563EB' },
  { name: 'Refusées',    value: 15, color: '#DC2626' },
  { name: 'Expirées',    value: 12, color: '#D97706' },
  { name: 'Annulées',    value: 8,  color: '#6B7280' }
];

export const CITY_STATS: CityStatPoint[] = [
  { city: 'Tunis',    pharmacies: 15, reservations: 580 },
  { city: 'Sfax',     pharmacies: 8,  reservations: 320 },
  { city: 'Sousse',   pharmacies: 6,  reservations: 240 },
  { city: 'Nabeul',   pharmacies: 5,  reservations: 180 },
  { city: 'Bizerte',  pharmacies: 4,  reservations: 150 }
];

export const SYSTEM_RULES: SystemRule[] = [
  { id: 'r1', label: 'Rayon maximal de recherche',    description: 'Distance maximale pour la recherche de pharmacies',  value: 50, unit: 'km'        },
  { id: 'r2', label: 'Rayon minimal de recherche',    description: 'Distance minimale pour la recherche de pharmacies',  value: 1,  unit: 'km'        },
  { id: 'r3', label: 'Limite de résultats',           description: 'Nombre maximal de pharmacies affichées',             value: 20, unit: 'résultats' }
];
