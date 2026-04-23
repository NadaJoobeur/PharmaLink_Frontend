import { ReservationStatus } from '../../../models/reservation.model';
import { AdminMedicationPharmacyOption } from '../models/medication-management.model';
import { AdminReclamation } from '../models/reclamation-management.model';
import { AdminReservationRecord } from '../models/reservation-management.model';

const isoHoursAgo = (hours: number): string => new Date(Date.now() - hours * 3_600_000).toISOString();

export const ADMIN_PHARMACY_OPTIONS: ReadonlyArray<AdminMedicationPharmacyOption> = [
  { id: 'ph-1', name: 'Pharmacie Centrale', city: 'Tunis'    },
  { id: 'ph-2', name: 'Pharmacie Palmier',  city: 'Sfax'     },
  { id: 'ph-3', name: 'Pharmacie Atlas',    city: 'Sousse'   },
  { id: 'ph-4', name: 'Pharmacie Medina',   city: 'Nabeul'   }
];

export const ADMIN_RESERVATION_DATA: ReadonlyArray<AdminReservationRecord> = [
  {
    id: 'res-101',
    pharmacyId: 'ph-1', pharmacyName: 'Pharmacie Centrale', pharmacyCity: 'Tunis',
    patientName: 'Sami Ben Ali', patientPhone: '+216 22 345 678', patientEmail: 'sami.benali@email.com',
    medications: [
      { medicationId: 'med-1', name: 'Doliprane',   dosage: '1000mg', quantity: 2 },
      { medicationId: 'med-3', name: 'Aerius',       dosage: '5mg',    quantity: 1 }
    ],
    status: ReservationStatus.Recuperee, hasOrdonnance: true,
    notes: 'Vérifier le dosage pédiatrique avant dispensation.',
    createdAt: '2026-04-02T08:10:00.000Z', updatedAt: '2026-04-02T10:10:00.000Z',
    confirmedAt: '2026-04-02T08:35:00.000Z', expiresAt: '2026-04-02T12:35:00.000Z', refusalReason: null
  },
  {
    id: 'res-102',
    pharmacyId: 'ph-2', pharmacyName: 'Pharmacie Palmier', pharmacyCity: 'Sfax',
    patientName: 'Nour Trabelsi', patientPhone: '+216 55 987 654', patientEmail: 'nour.trabelsi@email.com',
    medications: [{ medicationId: 'med-4', name: 'Oméprazole', dosage: '20mg', quantity: 1 }],
    status: ReservationStatus.Confirmee, hasOrdonnance: false, notes: null,
    createdAt: '2026-04-03T07:45:00.000Z', updatedAt: '2026-04-03T08:15:00.000Z',
    confirmedAt: '2026-04-03T08:15:00.000Z', expiresAt: '2026-04-03T10:15:00.000Z', refusalReason: null
  },
  {
    id: 'res-103',
    pharmacyId: 'ph-3', pharmacyName: 'Pharmacie Atlas', pharmacyCity: 'Sousse',
    patientName: 'Yassine Khalil', patientPhone: '+216 98 111 222', patientEmail: 'yassine.k@email.com',
    medications: [{ medicationId: 'med-5', name: 'Ibuprofène', dosage: '400mg', quantity: 2 }],
    status: ReservationStatus.Refusee, hasOrdonnance: false,
    notes: 'Le patient peut revenir sous 24h.',
    createdAt: '2026-04-01T13:20:00.000Z', updatedAt: '2026-04-01T13:50:00.000Z',
    confirmedAt: null, expiresAt: null, refusalReason: 'Stock indisponible temporairement.'
  },
  {
    id: 'res-104',
    pharmacyId: 'ph-4', pharmacyName: 'Pharmacie Medina', pharmacyCity: 'Nabeul',
    patientName: 'Meriem Dabbous', patientPhone: '+216 21 009 115', patientEmail: 'meriem.dabbous@email.com',
    medications: [{ medicationId: 'med-8', name: 'Smecta', dosage: '3g', quantity: 3 }],
    status: ReservationStatus.EnAttente, hasOrdonnance: true, notes: null,
    createdAt: isoHoursAgo(19), updatedAt: isoHoursAgo(19),
    confirmedAt: null, expiresAt: null, refusalReason: null
  },
  {
    id: 'res-105',
    pharmacyId: 'ph-1', pharmacyName: 'Pharmacie Centrale', pharmacyCity: 'Tunis',
    patientName: 'Walid Karray', patientPhone: '+216 96 330 120', patientEmail: 'walid.karray@email.com',
    medications: [
      { medicationId: 'med-2', name: 'Augmentin',       dosage: '1g',        quantity: 1 },
      { medicationId: 'med-7', name: 'Paracétamol Sirop', dosage: '120mg/5ml', quantity: 1 }
    ],
    status: ReservationStatus.Expiree, hasOrdonnance: true, notes: null,
    createdAt: '2026-03-30T09:00:00.000Z', updatedAt: '2026-03-30T12:00:00.000Z',
    confirmedAt: null, expiresAt: null, refusalReason: 'Délai de récupération dépassé.'
  },
  {
    id: 'res-106',
    pharmacyId: 'ph-2', pharmacyName: 'Pharmacie Palmier', pharmacyCity: 'Sfax',
    patientName: 'Aicha Bousnina', patientPhone: '+216 23 110 987', patientEmail: 'aicha.bousnina@email.com',
    medications: [{ medicationId: 'med-9', name: 'Ventoline', dosage: '100mcg', quantity: 1 }],
    status: ReservationStatus.Annulee, hasOrdonnance: false, notes: null,
    createdAt: '2026-04-01T10:05:00.000Z', updatedAt: '2026-04-01T10:17:00.000Z',
    confirmedAt: null, expiresAt: null, refusalReason: 'Annulation demandée par le patient.'
  },
  {
    id: 'res-107',
    pharmacyId: 'ph-3', pharmacyName: 'Pharmacie Atlas', pharmacyCity: 'Sousse',
    patientName: 'Karim Miled', patientPhone: '+216 55 001 990', patientEmail: 'karim.miled@email.com',
    medications: [{ medicationId: 'med-10', name: 'Flagyl', dosage: '500mg', quantity: 2 }],
    status: ReservationStatus.Confirmee, hasOrdonnance: true,
    notes: 'Priorité élevée signalée par le médecin traitant.',
    createdAt: '2026-04-05T07:15:00.000Z', updatedAt: '2026-04-05T07:42:00.000Z',
    confirmedAt: '2026-04-05T07:42:00.000Z', expiresAt: '2026-04-05T09:42:00.000Z', refusalReason: null
  },
  {
    id: 'res-108',
    pharmacyId: 'ph-4', pharmacyName: 'Pharmacie Medina', pharmacyCity: 'Nabeul',
    patientName: 'Ines Jouini', patientPhone: '+216 28 551 003', patientEmail: 'ines.jouini@email.com',
    medications: [{ medicationId: 'med-6', name: 'Clexane', dosage: '40mg', quantity: 1 }],
    status: ReservationStatus.EnAttente, hasOrdonnance: true, notes: null,
    createdAt: isoHoursAgo(7), updatedAt: isoHoursAgo(7),
    confirmedAt: null, expiresAt: null, refusalReason: null
  },
  // Deux nouvelles réservations bloquées
  {
    id: 'res-109',
    pharmacyId: 'ph-5', pharmacyName: 'Pharmacie El Amal', pharmacyCity: 'Bizerte',
    patientName: 'Fatma Bchira', patientPhone: '+216 52 741 963', patientEmail: 'fatma.bchira@email.com',
    medications: [
      { medicationId: 'med-2', name: 'Amoxicilline', dosage: '500mg', quantity: 2 },
      { medicationId: 'med-11', name: 'Ibuprofène',  dosage: '200mg', quantity: 1 }
    ],
    status: ReservationStatus.EnAttente, hasOrdonnance: true, notes: null,
    createdAt: isoHoursAgo(29), updatedAt: isoHoursAgo(29),
    confirmedAt: null, expiresAt: null, refusalReason: null
  },
  {
    id: 'res-110',
    pharmacyId: 'ph-1', pharmacyName: 'Pharmacie Centrale', pharmacyCity: 'Tunis',
    patientName: 'Sami Dhouibi', patientPhone: '+216 98 654 321', patientEmail: 'sami.dhouibi@email.com',
    medications: [
      { medicationId: 'med-1',  name: 'Doliprane',  dosage: '1000mg', quantity: 1 },
      { medicationId: 'med-12', name: 'Ibuprofène',  dosage: '400mg',  quantity: 1 }
    ],
    status: ReservationStatus.EnAttente, hasOrdonnance: false, notes: null,
    createdAt: isoHoursAgo(4), updatedAt: isoHoursAgo(4),
    confirmedAt: null, expiresAt: null, refusalReason: null
  }
];

export const ADMIN_RECLAMATION_DATA: ReadonlyArray<AdminReclamation> = [
  {
    id: 'rec-201', sourceRole: 'patient', senderName: 'Hajer Ben Salem', senderEmail: 'hajer.bensalem@email.com',
    claimType: 'Réservation non mise à jour',
    message: 'La réservation est marquée comme livrée mais je ne l\'ai pas reçue en pharmacie.',
    pharmacyName: 'Pharmacie Centrale', createdAt: isoHoursAgo(8),
    status: 'nouvelle', response: null, respondedAt: null
  },
  {
    id: 'rec-202', sourceRole: 'pharmacien', senderName: 'Mina Chaabane', senderEmail: 'mina.chaabane@mail.com',
    claimType: 'Incohérence de stock synchronisé',
    message: 'Le stock affiche une différence avec notre inventaire réel pour plusieurs références.',
    pharmacyName: 'Pharmacie Atlas', createdAt: isoHoursAgo(18),
    status: 'en_cours', response: 'Demande bien reçue. Une vérification technique est en cours.',
    respondedAt: isoHoursAgo(17.5)
  },
  {
    id: 'rec-203', sourceRole: 'assistant', senderName: 'Salma Khelifi', senderEmail: 'salma.khelifi@mail.com',
    claimType: 'Accès assistant bloqué',
    message: 'Le module réservations reste bloqué après la connexion depuis le poste assistant.',
    pharmacyName: 'Pharmacie Palmier', createdAt: isoHoursAgo(31),
    status: 'nouvelle', response: null, respondedAt: null
  },
  {
    id: 'rec-204', sourceRole: 'patient', senderName: 'Nour Trabelsi', senderEmail: 'nour.trabelsi@email.com',
    claimType: 'Médicament non trouvé',
    message: 'Une partie de ma réservation était manquante lors du retrait.',
    pharmacyName: 'Pharmacie Palmier', createdAt: '2026-04-02T13:05:00.000Z',
    status: 'traitee', response: 'Nous avons procédé au remboursement partiel.',
    respondedAt: '2026-04-02T15:42:00.000Z'
  },
  {
    id: 'rec-205', sourceRole: 'pharmacien', senderName: 'Nabil Jlassi', senderEmail: 'nabil.jlassi@mail.com',
    claimType: 'Accès assistant bloqué',
    message: 'Le compte de mon assistant est en attente depuis hier et doit etre traite rapidement.',
    pharmacyName: 'Pharmacie Medina', createdAt: isoHoursAgo(42),
    status: 'en_cours', response: 'Le dossier est passé en priorité haute.',
    respondedAt: isoHoursAgo(41.5)
  }
];
