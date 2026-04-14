import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

import { Reservation, ReservationStatus } from '../models/reservation.model';
import { StockAlertItem } from '../models/stock-alerts.model';

// ── Mock Stock ───────────────────────────────────────────────────────────────

const MOCK_STOCK: StockAlertItem[] = [
  {
    id: 'med-1',
    name: 'Doliprane',
    dosage: '1000mg',
    dci: 'Paracétamol',
    forme: 'Comprimé',
    laboratoire: 'Sanofi',
    quantity: 42,
    threshold: 10,
    price: 3.500,
    stockLevel: 'disponible',
  },
  {
    id: 'med-2',
    name: 'Amoxicilline',
    dosage: '500mg',
    dci: 'Amoxicilline',
    forme: 'Gélule',
    laboratoire: 'Arrow',
    quantity: 8,
    threshold: 10,
    price: 7.200,
    stockLevel: 'faible',
  },
  {
    id: 'med-3',
    name: 'Ibuprofène',
    dosage: '400mg',
    dci: 'Ibuprofène',
    forme: 'Comprimé',
    laboratoire: 'Mylan',
    quantity: 0,
    threshold: 5,
    price: 4.800,
    stockLevel: 'rupture',
  },
  {
    id: 'med-4',
    name: 'Oméprazole',
    dosage: '20mg',
    dci: 'Oméprazole',
    forme: 'Gélule gastro-résistante',
    laboratoire: 'Biogaran',
    quantity: 25,
    threshold: 8,
    price: 9.600,
    stockLevel: 'disponible',
  },
];

// ── Mock Reservations ────────────────────────────────────────────────────────

const MOCK_RESERVATIONS: Reservation[] = [
  {
    id:            'res-001',
    patientName:   'Sami Ben Ali',
    patientPhone:  '+216 22 345 678',
    patientEmail:  'sami.benali@email.com',
    medications: [
      { medicationId: 'med-1', name: 'Doliprane 1000mg',   dosage: '1000mg', quantity: 2 },
      { medicationId: 'med-2', name: 'Amoxicilline 500mg', dosage: '500mg',  quantity: 1 },
    ],
    status:        ReservationStatus.Recuperee,
    hasOrdonnance: true,
    notes:         'Patient allergique à la pénicilline — vérifier avant dispensation.',
    createdAt:     '2026-03-24T09:15:00.000Z',
    updatedAt:     '2026-03-24T09:15:00.000Z',
    confirmedAt:   null,
    expiresAt:     null,
    refusalReason: null,
  },
  {
    id:            'res-002',
    patientName:   'Nour Trabelsi',
    patientPhone:  '+216 55 987 654',
    patientEmail:  'nour.trabelsi@email.com',
    medications: [
      { medicationId: 'med-4', name: 'Oméprazole 20mg', dosage: '20mg', quantity: 1 },
    ],
    status:        ReservationStatus.Confirmee,
    hasOrdonnance: false,
    notes:         null,
    createdAt:     '2026-03-24T08:00:00.000Z',
    updatedAt:     '2026-03-24T08:30:00.000Z',
    confirmedAt:   '2026-03-24T08:30:00.000Z',
    expiresAt:     '2026-03-24T10:30:00.000Z',
    refusalReason: null,
  },
  {
    id:            'res-003',
    patientName:   'Yassine Khalil',
    patientPhone:  '+216 98 111 222',
    patientEmail:  'yassine.k@email.com',
    medications: [
      { medicationId: 'med-3', name: 'Ibuprofène 400mg', dosage: '400mg', quantity: 3 },
    ],
    status:        ReservationStatus.Expiree,
    hasOrdonnance: false,
    notes:         null,
    createdAt:     '2026-03-23T14:00:00.000Z',
    updatedAt:     '2026-03-23T14:20:00.000Z',
    confirmedAt:   null,
    expiresAt:     null,
    refusalReason: 'Médicament en rupture de stock',
  },
];

// ── Payload ──────────────────────────────────────────────────────────────────

export interface UpdateStatusPayload {
  status:         ReservationStatus;
  refusalReason?: string;
}

// ── Service ──────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class ReservationService {

  // TODO — intégration back : remplacer les méthodes mock par HttpClient
  // private readonly http = inject(HttpClient);

  private readonly reservations: Reservation[] = structuredClone(MOCK_RESERVATIONS);

  getAll(): Observable<Reservation[]> {
    return of(structuredClone(this.reservations)).pipe(delay(300));
  }

  getById(id: string): Observable<Reservation> {
    const found = this.reservations.find(r => r.id === id);
    if (!found) {
      return throwError(() => new Error(`Réservation introuvable : ${id}`));
    }
    return of(structuredClone(found)).pipe(delay(300));
  }

  getStock(): Observable<StockAlertItem[]> {
    return of(structuredClone(MOCK_STOCK)).pipe(delay(200));
  }

  updateStatus(id: string, payload: UpdateStatusPayload): Observable<Reservation> {
    const index = this.reservations.findIndex(r => r.id === id);
    if (index === -1) {
      return throwError(() => new Error(`Réservation introuvable : ${id}`));
    }

    const now     = new Date().toISOString();
    const current = this.reservations[index];

    const updated: Reservation = {
      ...current,
      status:        payload.status,
      updatedAt:     now,
      refusalReason: payload.refusalReason ?? null,
      confirmedAt:   payload.status === ReservationStatus.Confirmee
                       ? now
                       : current.confirmedAt,
      expiresAt:     payload.status === ReservationStatus.Confirmee
                       ? new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
                       : null,
    };

    this.reservations[index] = updated;
    return of(structuredClone(updated)).pipe(delay(400));
  }
}
