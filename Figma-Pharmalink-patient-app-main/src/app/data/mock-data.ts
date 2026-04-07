export interface Medication {
  id: string;
  name: string;
  dci: string;
  dosage: string;
  form: string;
  generic: boolean;
  genericOf?: string;
  price?: string;
}

export interface Pharmacy {
  id: string;
  name: string;
  address: string;
  distance: string;
  distanceKm: number;
  phone: string;
  openNow: boolean;
  hours: string;
  lat: number;
  lng: number;
  medications: { medicationId: string; available: boolean; stock: "high" | "low" | "out" }[];
}

export type ReservationStatus = "pending" | "confirmed" | "refused" | "cancelled" | "expired" | "retrieved";

export interface Reservation {
  id: string;
  pharmacyId: string;
  medications: { medicationId: string; quantity: number }[];
  status: ReservationStatus;
  createdAt: string;
  deadline: string;
  statusHistory: { status: ReservationStatus; date: string; note?: string }[];
  hasOrdonnance?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "success" | "warning" | "info" | "error";
  reservationId?: string;
}

export const medications: Medication[] = [
  { id: "med1", name: "Doliprane", dci: "Paracétamol", dosage: "1000mg", form: "Comprimé", generic: false },
  { id: "med2", name: "Efferalgan", dci: "Paracétamol", dosage: "500mg", form: "Comprimé effervescent", generic: false },
  { id: "med3", name: "Paracétamol Biogaran", dci: "Paracétamol", dosage: "1000mg", form: "Comprimé", generic: true, genericOf: "Doliprane" },
  { id: "med4", name: "Amoxicilline Sandoz", dci: "Amoxicilline", dosage: "500mg", form: "Gélule", generic: true },
  { id: "med5", name: "Augmentin", dci: "Amoxicilline + Acide clavulanique", dosage: "1g/125mg", form: "Comprimé pelliculé", generic: false },
  { id: "med6", name: "Ibuprofène Mylan", dci: "Ibuprofène", dosage: "400mg", form: "Comprimé", generic: true },
  { id: "med7", name: "Advil", dci: "Ibuprofène", dosage: "200mg", form: "Comprimé enrobé", generic: false },
  { id: "med8", name: "Ventoline", dci: "Salbutamol", dosage: "100µg/dose", form: "Suspension pour inhalation", generic: false },
  { id: "med9", name: "Levothyrox", dci: "Lévothyroxine sodique", dosage: "75µg", form: "Comprimé sécable", generic: false },
  { id: "med10", name: "Metformine Arrow", dci: "Metformine", dosage: "850mg", form: "Comprimé pelliculé", generic: true },
  { id: "med11", name: "Spasfon", dci: "Phloroglucinol", dosage: "80mg", form: "Comprimé enrobé", generic: false },
  { id: "med12", name: "Smecta", dci: "Diosmectite", dosage: "3g", form: "Poudre pour suspension buvable", generic: false },
  { id: "med13", name: "Gaviscon", dci: "Alginate de sodium", dosage: "500mg", form: "Suspension buvable", generic: false },
  { id: "med14", name: "Kardégic", dci: "Acétylsalicylate de DL-Lysine", dosage: "75mg", form: "Poudre pour solution buvable", generic: false },
  { id: "med15", name: "Tahor", dci: "Atorvastatine", dosage: "10mg", form: "Comprimé pelliculé", generic: false },
];

export const pharmacies: Pharmacy[] = [
  {
    id: "ph1",
    name: "Pharmacie du Centre",
    address: "12 Rue de la République, 75001 Paris",
    distance: "350m",
    distanceKm: 0.35,
    phone: "01 42 33 45 67",
    openNow: true,
    hours: "8h30 - 20h00",
    lat: 48.8606,
    lng: 2.3476,
    medications: [
      { medicationId: "med1", available: true, stock: "high" },
      { medicationId: "med2", available: true, stock: "low" },
      { medicationId: "med4", available: true, stock: "high" },
      { medicationId: "med5", available: false, stock: "out" },
      { medicationId: "med7", available: true, stock: "high" },
      { medicationId: "med8", available: true, stock: "low" },
      { medicationId: "med11", available: true, stock: "high" },
    ],
  },
  {
    id: "ph2",
    name: "Pharmacie Lafayette",
    address: "45 Avenue des Champs-Élysées, 75008 Paris",
    distance: "800m",
    distanceKm: 0.8,
    phone: "01 47 23 56 78",
    openNow: true,
    hours: "9h00 - 21h00",
    lat: 48.8698,
    lng: 2.3075,
    medications: [
      { medicationId: "med1", available: true, stock: "high" },
      { medicationId: "med3", available: true, stock: "high" },
      { medicationId: "med5", available: true, stock: "high" },
      { medicationId: "med6", available: true, stock: "low" },
      { medicationId: "med9", available: true, stock: "high" },
      { medicationId: "med12", available: true, stock: "high" },
      { medicationId: "med13", available: true, stock: "high" },
    ],
  },
  {
    id: "ph3",
    name: "Pharmacie de la Gare",
    address: "3 Place de la Gare, 75010 Paris",
    distance: "1.2km",
    distanceKm: 1.2,
    phone: "01 40 34 67 89",
    openNow: false,
    hours: "8h00 - 19h30",
    lat: 48.8768,
    lng: 2.3588,
    medications: [
      { medicationId: "med1", available: true, stock: "high" },
      { medicationId: "med2", available: true, stock: "high" },
      { medicationId: "med4", available: true, stock: "high" },
      { medicationId: "med6", available: true, stock: "high" },
      { medicationId: "med10", available: true, stock: "low" },
      { medicationId: "med14", available: true, stock: "high" },
      { medicationId: "med15", available: true, stock: "high" },
    ],
  },
  {
    id: "ph4",
    name: "Grande Pharmacie de Paris",
    address: "78 Boulevard Saint-Germain, 75005 Paris",
    distance: "2.1km",
    distanceKm: 2.1,
    phone: "01 43 54 32 10",
    openNow: true,
    hours: "8h00 - 22h00",
    lat: 48.8530,
    lng: 2.3499,
    medications: [
      { medicationId: "med1", available: true, stock: "high" },
      { medicationId: "med2", available: true, stock: "high" },
      { medicationId: "med3", available: true, stock: "high" },
      { medicationId: "med5", available: true, stock: "low" },
      { medicationId: "med7", available: true, stock: "high" },
      { medicationId: "med8", available: true, stock: "high" },
      { medicationId: "med9", available: true, stock: "high" },
      { medicationId: "med11", available: true, stock: "high" },
    ],
  },
  {
    id: "ph5",
    name: "Pharmacie Monge",
    address: "22 Rue Monge, 75005 Paris",
    distance: "3.5km",
    distanceKm: 3.5,
    phone: "01 45 87 65 43",
    openNow: true,
    hours: "9h00 - 20h00",
    lat: 48.8467,
    lng: 2.3517,
    medications: [
      { medicationId: "med1", available: false, stock: "out" },
      { medicationId: "med4", available: true, stock: "high" },
      { medicationId: "med6", available: true, stock: "high" },
      { medicationId: "med10", available: true, stock: "high" },
      { medicationId: "med12", available: true, stock: "low" },
      { medicationId: "med13", available: true, stock: "high" },
    ],
  },
];

export const initialReservations: Reservation[] = [
  {
    id: "res1",
    pharmacyId: "ph1",
    medications: [{ medicationId: "med1", quantity: 2 }],
    status: "confirmed",
    createdAt: "2026-02-22T14:30:00",
    deadline: "2026-02-23T18:00:00",
    statusHistory: [
      { status: "pending", date: "2026-02-22T14:30:00" },
      { status: "confirmed", date: "2026-02-22T15:10:00", note: "Confirmée par la pharmacie" },
    ],
  },
  {
    id: "res2",
    pharmacyId: "ph2",
    medications: [
      { medicationId: "med5", quantity: 1 },
      { medicationId: "med6", quantity: 1 },
    ],
    status: "retrieved",
    createdAt: "2026-02-21T10:00:00",
    deadline: "2026-02-23T20:00:00",
    statusHistory: [
      { status: "pending", date: "2026-02-21T10:00:00" },
      { status: "confirmed", date: "2026-02-21T10:45:00", note: "Confirmée par la pharmacie" },
      { status: "retrieved", date: "2026-02-22T09:00:00", note: "Récupérée par le patient" },
    ],
    hasOrdonnance: true,
  },
  {
    id: "res3",
    pharmacyId: "ph3",
    medications: [{ medicationId: "med4", quantity: 1 }],
    status: "expired",
    createdAt: "2026-02-18T16:00:00",
    deadline: "2026-02-19T19:30:00",
    statusHistory: [
      { status: "pending", date: "2026-02-18T16:00:00" },
      { status: "confirmed", date: "2026-02-18T16:30:00", note: "Confirmée par la pharmacie" },
      { status: "expired", date: "2026-02-19T19:30:00", note: "Délai de récupération dépassé" },
    ],
  },
];

export const initialNotifications: AppNotification[] = [
  {
    id: "notif1",
    title: "Réservation confirmée",
    message: "Votre réservation a été confirmée par Pharmacie du Centre.",
    time: "Il y a 2h",
    read: false,
    type: "success",
    reservationId: "res1",
  },
  {
    id: "notif2",
    title: "Réservation récupérée",
    message: "Votre commande a été récupérée chez Pharmacie Lafayette.",
    time: "Il y a 5h",
    read: false,
    type: "success",
    reservationId: "res2",
  },
  {
    id: "notif3",
    title: "Réservation expire bientôt",
    message: "Votre réservation chez Pharmacie du Centre expire aujourd'hui à 18:00.",
    time: "Il y a 8h",
    read: true,
    type: "warning",
    reservationId: "res1",
  },
  {
    id: "notif4",
    title: "Réservation expirée",
    message: "Votre réservation chez Pharmacie de la Gare a expiré. Vous pouvez en créer une nouvelle.",
    time: "Il y a 3 jours",
    read: true,
    type: "error",
    reservationId: "res3",
  },
];