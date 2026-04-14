import { Injectable } from '@angular/core';

import {
  PATIENT_INITIAL_NOTIFICATIONS,
  PATIENT_INITIAL_RESERVATIONS,
  PATIENT_MEDICATIONS,
  PATIENT_NAME,
  PATIENT_PHARMACIES
} from '../data/patient-mock.data';
import { Medication } from '../models/medication.model';
import { PatientNotification } from '../models/notification.model';
import { Pharmacy } from '../models/pharmacy.model';
import { Reservation } from '../models/reservation.model';

@Injectable({ providedIn: 'root' })
export class PatientRepository {
  getPatientName(): string {
    return PATIENT_NAME;
  }

  getMedications(): ReadonlyArray<Medication> {
    return PATIENT_MEDICATIONS;
  }

  getPharmacies(): ReadonlyArray<Pharmacy> {
    return PATIENT_PHARMACIES;
  }

  getInitialReservations(): ReadonlyArray<Reservation> {
    return PATIENT_INITIAL_RESERVATIONS;
  }

  getInitialNotifications(): ReadonlyArray<PatientNotification> {
    return PATIENT_INITIAL_NOTIFICATIONS;
  }
}
