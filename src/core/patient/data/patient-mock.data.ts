import { Medication } from '../models/medication.model';
import { PatientNotification } from '../models/notification.model';
import { Pharmacy } from '../models/pharmacy.model';
import { Reservation, ReservationStatus } from '../models/reservation.model';

export const PATIENT_NAME = 'Sarra Ben Ali';

export const PATIENT_MEDICATIONS: ReadonlyArray<Medication> = [
  { id: 'med1', name: 'Doliprane', dci: 'Paracetamol', dosage: '1000mg', form: 'Comprime', generic: false },
  { id: 'med2', name: 'Efferalgan', dci: 'Paracetamol', dosage: '500mg', form: 'Comprime effervescent', generic: false },
  { id: 'med3', name: 'Paracetamol Biogaran', dci: 'Paracetamol', dosage: '1000mg', form: 'Comprime', generic: true, genericOf: 'Doliprane' },
  { id: 'med4', name: 'Amoxicilline Sandoz', dci: 'Amoxicilline', dosage: '500mg', form: 'Gelule', generic: true },
  { id: 'med5', name: 'Augmentin', dci: 'Amoxicilline + Acide clavulanique', dosage: '1g/125mg', form: 'Comprime pellicule', generic: false },
  { id: 'med6', name: 'Ibuprofene Mylan', dci: 'Ibuprofene', dosage: '400mg', form: 'Comprime', generic: true },
  { id: 'med7', name: 'Advil', dci: 'Ibuprofene', dosage: '200mg', form: 'Comprime enrobe', generic: false },
  { id: 'med8', name: 'Ventoline', dci: 'Salbutamol', dosage: '100ug/dose', form: 'Suspension pour inhalation', generic: false },
  { id: 'med9', name: 'Levothyrox', dci: 'Levothyroxine sodique', dosage: '75ug', form: 'Comprime secable', generic: false },
  { id: 'med10', name: 'Metformine Arrow', dci: 'Metformine', dosage: '850mg', form: 'Comprime pellicule', generic: true },
  { id: 'med11', name: 'Spasfon', dci: 'Phloroglucinol', dosage: '80mg', form: 'Comprime enrobe', generic: false },
  { id: 'med12', name: 'Smecta', dci: 'Diosmectite', dosage: '3g', form: 'Poudre pour suspension buvable', generic: false },
  { id: 'med13', name: 'Gaviscon', dci: 'Alginate de sodium', dosage: '500mg', form: 'Suspension buvable', generic: false },
  { id: 'med14', name: 'Kardegic', dci: 'Acetylsalicylate de DL-Lysine', dosage: '75mg', form: 'Poudre pour solution buvable', generic: false },
  { id: 'med15', name: 'Tahor', dci: 'Atorvastatine', dosage: '10mg', form: 'Comprime pellicule', generic: false }
];

export const PATIENT_PHARMACIES: ReadonlyArray<Pharmacy> = [
  {
    id: 'ph1',
    name: 'Pharmacie El Medina',
    address: '12 Avenue Habib Bourguiba, 1001 Tunis',
    distance: '350m',
    distanceKm: 0.35,
    phone: '+216 71 234 567',
    openNow: true,
    hours: '8h30 - 20h00',
    lat: 36.8062,
    lng: 10.1802,
    medications: [
      { medicationId: 'med1', available: true, stock: 'high' },
      { medicationId: 'med2', available: true, stock: 'low' },
      { medicationId: 'med4', available: true, stock: 'high' },
      { medicationId: 'med5', available: false, stock: 'out' },
      { medicationId: 'med7', available: true, stock: 'high' },
      { medicationId: 'med8', available: true, stock: 'low' },
      { medicationId: 'med11', available: true, stock: 'high' }
    ]
  },
  {
    id: 'ph2',
    name: 'Pharmacie Bab Bhar',
    address: '45 Avenue de la Liberte, 1002 Tunis',
    distance: '800m',
    distanceKm: 0.8,
    phone: '+216 71 345 678',
    openNow: true,
    hours: '9h00 - 21h00',
    lat: 36.8119,
    lng: 10.1885,
    medications: [
      { medicationId: 'med1', available: true, stock: 'high' },
      { medicationId: 'med3', available: true, stock: 'high' },
      { medicationId: 'med5', available: true, stock: 'high' },
      { medicationId: 'med6', available: true, stock: 'low' },
      { medicationId: 'med9', available: true, stock: 'high' },
      { medicationId: 'med12', available: true, stock: 'high' },
      { medicationId: 'med13', available: true, stock: 'high' }
    ]
  },
  {
    id: 'ph3',
    name: 'Pharmacie de la Kasbah',
    address: '3 Place de la Kasbah, 1006 Tunis',
    distance: '1.2km',
    distanceKm: 1.2,
    phone: '+216 71 456 789',
    openNow: false,
    hours: '8h00 - 19h30',
    lat: 36.7988,
    lng: 10.1706,
    medications: [
      { medicationId: 'med1', available: true, stock: 'high' },
      { medicationId: 'med2', available: true, stock: 'high' },
      { medicationId: 'med4', available: true, stock: 'high' },
      { medicationId: 'med6', available: true, stock: 'high' },
      { medicationId: 'med10', available: true, stock: 'low' },
      { medicationId: 'med14', available: true, stock: 'high' },
      { medicationId: 'med15', available: true, stock: 'high' }
    ]
  },
  {
    id: 'ph4',
    name: 'Grande Pharmacie de Tunis',
    address: '78 Rue de Marseille, 1001 Tunis',
    distance: '2.1km',
    distanceKm: 2.1,
    phone: '+216 71 567 890',
    openNow: true,
    hours: '8h00 - 22h00',
    lat: 36.8035,
    lng: 10.1837,
    medications: [
      { medicationId: 'med1', available: true, stock: 'high' },
      { medicationId: 'med2', available: true, stock: 'high' },
      { medicationId: 'med3', available: true, stock: 'high' },
      { medicationId: 'med5', available: true, stock: 'low' },
      { medicationId: 'med7', available: true, stock: 'high' },
      { medicationId: 'med8', available: true, stock: 'high' },
      { medicationId: 'med9', available: true, stock: 'high' },
      { medicationId: 'med11', available: true, stock: 'high' }
    ]
  },
  {
    id: 'ph5',
    name: 'Pharmacie El Menzah',
    address: "22 Avenue de l'UMA, 1082 Tunis",
    distance: '3.5km',
    distanceKm: 3.5,
    phone: '+216 70 223 344',
    openNow: true,
    hours: '9h00 - 20h00',
    lat: 36.8367,
    lng: 10.1601,
    medications: [
      { medicationId: 'med1', available: false, stock: 'out' },
      { medicationId: 'med4', available: true, stock: 'high' },
      { medicationId: 'med6', available: true, stock: 'high' },
      { medicationId: 'med10', available: true, stock: 'high' },
      { medicationId: 'med12', available: true, stock: 'low' },
      { medicationId: 'med13', available: true, stock: 'high' }
    ]
  }
];

export const PATIENT_INITIAL_RESERVATIONS: ReadonlyArray<Reservation> = [
  {
    id: 'res1',
    pharmacyId: 'ph1',
    medications: [{ medicationId: 'med1', quantity: 2 }],
    status: 'confirmed',
    createdAt: '2026-02-22T14:30:00',
    deadline: '2026-02-23T18:00:00',
    statusHistory: [
      { status: 'pending', date: '2026-02-22T14:30:00' },
      { status: 'confirmed', date: '2026-02-22T15:10:00', note: 'Confirmée par la pharmacie' }
    ]
  },
  {
    id: 'res2',
    pharmacyId: 'ph2',
    medications: [
      { medicationId: 'med5', quantity: 1 },
      { medicationId: 'med6', quantity: 1 }
    ],
    status: 'retrieved',
    createdAt: '2026-02-21T10:00:00',
    deadline: '2026-02-23T20:00:00',
    statusHistory: [
      { status: 'pending', date: '2026-02-21T10:00:00' },
      { status: 'confirmed', date: '2026-02-21T10:45:00', note: 'Confirmée par la pharmacie' },
      { status: 'retrieved', date: '2026-02-22T09:00:00', note: 'Récupérée par le patient' }
    ],
    hasOrdonnance: true
  },
  {
    id: 'res3',
    pharmacyId: 'ph3',
    medications: [{ medicationId: 'med4', quantity: 1 }],
    status: 'expired',
    createdAt: '2026-02-18T16:00:00',
    deadline: '2026-02-19T19:30:00',
    statusHistory: [
      { status: 'pending', date: '2026-02-18T16:00:00' },
      { status: 'confirmed', date: '2026-02-18T16:30:00', note: 'Confirmée par la pharmacie' },
      { status: 'expired', date: '2026-02-19T19:30:00', note: 'Délai de récupération dépassé' }
    ]
  }
];

export const PATIENT_INITIAL_NOTIFICATIONS: ReadonlyArray<PatientNotification> = [
  {
    id: 'notif1',
    title: 'R\u00e9servation confirm\u00e9e',
    message: 'Votre r\u00e9servation a \u00e9t\u00e9 confirm\u00e9e par Pharmacie El Medina.',
    time: 'Il y a 2h',
    read: false,
    type: 'success',
    reservationId: 'res1'
  },
  {
    id: 'notif2',
    title: 'R\u00e9servation r\u00e9cup\u00e9r\u00e9e',
    message: 'Votre commande a \u00e9t\u00e9 r\u00e9cup\u00e9r\u00e9e chez Pharmacie Bab Bhar.',
    time: 'Il y a 5h',
    read: false,
    type: 'success',
    reservationId: 'res2'
  },
  {
    id: 'notif3',
    title: 'R\u00e9servation expire bient\u00f4t',
    message: "Votre r\u00e9servation chez Pharmacie El Medina expire aujourd'hui \u00e0 18:00.",
    time: 'Il y a 8h',
    read: true,
    type: 'warning',
    reservationId: 'res1'
  },
  {
    id: 'notif4',
    title: 'R\u00e9servation expir\u00e9e',
    message: 'Votre r\u00e9servation chez Pharmacie de la Kasbah a expir\u00e9. Vous pouvez en cr\u00e9er une nouvelle.',
    time: 'Il y a 3 jours',
    read: true,
    type: 'error',
    reservationId: 'res3'
  }
];

export const RESERVATION_STATUS_LABELS: Readonly<Record<ReservationStatus, string>> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  refused: 'Refusée',
  cancelled: 'Annulée',
  expired: 'Expirée',
  retrieved: 'Récupérée'
};
