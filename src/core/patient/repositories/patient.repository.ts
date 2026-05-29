import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, switchMap, throwError } from 'rxjs';

import {
  AdminReclamation,
  AdminReclamationSubmissionPayload,
  ReclamationStatus,
  toReclamationTypeLabel
} from '../../admin/models/reclamation-management.model';
import { decodeEscapedUnicode } from '../../utils/text-encoding.util';
import { environment } from '../../../environments/environment';
import { Medication } from '../models/medication.model';
import {
  PatientNotification,
  PatientNotificationApiResponse,
  toPatientNotificationFromApi
} from '../models/notification.model';
import { Pharmacy, PharmacyStockLevel } from '../models/pharmacy.model';
import {
  Reservation,
  ReservationHistoryEntry,
  ReservationMedication,
  ReservationStatus
} from '../models/reservation.model';
import { ScanResult } from '../models/scan.model';

interface ApiArrayWrapper<T> {
  readonly content?: T[];
  readonly data?: T[];
  readonly items?: T[];
  readonly results?: T[];
}

interface MedicationApi {
  readonly id: number;
  readonly name: string;
  readonly dci?: string;
  readonly form?: string;
  readonly dosageAmount?: string;
  readonly dosageUnit?: string;
  readonly genericMedicament?: boolean;
  readonly genericOfId?: number | null;
  readonly allIds?: ReadonlyArray<number>;
}

interface PharmacyMedicationApi {
  readonly medicationId: number;
  readonly medicationName?: string;
  readonly available: boolean;
  readonly stock?: number | null;
}

interface PharmacyApi {
  readonly pharmacyId: number;
  readonly name: string;
  readonly address: string;
  readonly distanceKm: number;
  readonly phone: string;
  readonly open: boolean;
  readonly hours?: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly medications: PharmacyMedicationApi[];
}

interface ReservationMedicationApi {
  readonly medicationId: number;
  readonly medicationName?: string;
  readonly quantity: number;
}

interface ReservationStatusHistoryApi {
  readonly status: string;
  readonly date: string;
  readonly note?: string;
}

interface ReservationApi {
  readonly reservationId: number;
  readonly pharmacyId: number;
  readonly status: string;
  readonly hasOrdonnance?: boolean;
  readonly ordonnanceImageUrl?: string | null;
  readonly createdAt: string;
  readonly updatedAt?: string;
  readonly expiresAt: string;
  readonly statusHistory?: ReservationStatusHistoryApi[];
  readonly medications: ReservationMedicationApi[];
}

type NotificationApi = PatientNotificationApiResponse;

interface ProfileApi {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phone: string;
  readonly birthDate: string;
  readonly buildingNumber?: string | null;
  readonly street?: string | null;
  readonly address?: string | null;
  readonly city: string;
  readonly postalCode: string;
  readonly latitude?: number | null;
  readonly longitude?: number | null;
}

interface OrdonnanceApiMedication {
  readonly id: number;
  readonly medicationId?: number | null;
  readonly detectedName: string;
  readonly detectedDosage?: string;
}

interface OrdonnanceApi {
  readonly id: number;
  readonly imageUrl?: string;
  readonly medications?: OrdonnanceApiMedication[];
}

interface ReclamationApi {
  readonly id: number;
  readonly sourceRole: string;
  readonly senderName: string;
  readonly senderEmail: string;
  readonly pharmacyName: string | null;
  readonly claimType: string;
  readonly customClaimType?: string | null;
  readonly message: string;
  readonly status: string;
  readonly response: string | null;
  readonly respondedAt: string | null;
  readonly createdAt: string;
}

export interface PatientProfile {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phone: string;
  readonly birthDate: string;
  readonly buildingNumber: string;
  readonly street: string;
  readonly address: string;
  readonly city: string;
  readonly postalCode: string;
  readonly latitude: number | null;
  readonly longitude: number | null;
}

export interface UpdatePatientProfilePayload {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phone: string;
  readonly birthDate: string;
  readonly buildingNumber: string;
  readonly street: string;
  readonly city: string;
  readonly postalCode: string;
  readonly currentPassword?: string;
  readonly newPassword?: string;
  readonly confirmPassword?: string;
}

export interface SearchPharmaciesPayload {
  readonly radiusKm: number;
  readonly onlyOpen: boolean;
  readonly medicationIds?: ReadonlyArray<string>;
  readonly patientLatitude: number;
  readonly patientLongitude: number;
}

export interface SearchPharmaciesFromScanPayload {
  readonly radiusKm: number;
  readonly onlyOpen: boolean;
  readonly medicationLabels: ReadonlyArray<string>;
  readonly patientLatitude: number;
  readonly patientLongitude: number;
}

export interface CreateReservationPayload {
  readonly pharmacyId: string;
  readonly hasOrdonnance: boolean;
  readonly ordonnanceId?: string | null;
  readonly ordonnanceImageUrl: string | null;
  readonly medicaments: ReadonlyArray<ReservationMedication>;
}

export interface UploadOrdonnanceResult {
  readonly ordonnanceId: string | null;
  readonly ordonnanceImageUrl: string | null;
}

export interface ScanOrdonnanceResult {
  readonly ordonnanceId: string | null;
  readonly ordonnanceImageUrl: string | null;
  readonly results: ReadonlyArray<ScanResult>;
}

interface ApiErrorPayload {
  readonly message?: string;
  readonly error?: string;
  readonly status?: number;
}

const MEDICATION_FORM_LABELS: Readonly<Record<string, string>> = {
  COMPRIME: 'Comprime',
  GELULE: 'Gelule',
  SIROP: 'Sirop',
  INJECTABLE: 'Injectable',
  POMMADE: 'Pommade',
  SUPPOSITOIRE: 'Suppositoire',
  POUDRE: 'Poudre'
};

@Injectable({ providedIn: 'root' })
export class PatientRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  getProfile(): Observable<PatientProfile> {
    return this.http.get<ProfileApi>(`${this.baseUrl}/api/patient/profile`).pipe(
      map((profile) => this.toProfile(profile))
    );
  }

  deleteReclamation(reclamationId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/reclamations/${reclamationId}`);
  }

  updateProfile(payload: UpdatePatientProfilePayload): Observable<PatientProfile> {
    return this.http.put<ProfileApi>(`${this.baseUrl}/api/patient/profile`, payload).pipe(
      map((profile) => this.toProfile(profile))
    );
  }

  updateLocation(latitude: number, longitude: number): Observable<PatientProfile> {
    return this.http
      .patch<ProfileApi>(`${this.baseUrl}/api/patient/profile/location`, {
        latitude,
        longitude
      })
      .pipe(map((profile) => this.toProfile(profile)));
  }

  searchMedications(query?: {
    readonly text?: string;
    readonly form?: string;
    readonly dosageAmount?: string;
    readonly dosageUnit?: string;
  }): Observable<ReadonlyArray<Medication>> {
    let params = new HttpParams();

    if (query?.text?.trim()) {
      params = params.set('query', query.text.trim());
    }

    if (query?.form?.trim()) {
      params = params.set('form', query.form.trim());
    }

    if (query?.dosageAmount?.trim()) {
      params = params.set('dosageAmount', query.dosageAmount.trim());

      if (query?.dosageUnit?.trim()) {
        params = params.set('dosageUnit', this.normalizeDosageUnitForApi(query.dosageUnit));
      }
    }

    return this.http
      .get<MedicationApi[] | ApiArrayWrapper<MedicationApi>>(`${this.baseUrl}/api/medications/search`, { params })
      .pipe(map((payload) => this.toMedications(payload)));
  }

  searchPharmacies(payload: SearchPharmaciesPayload): Observable<ReadonlyArray<Pharmacy>> {
    let params = new HttpParams()
      .set('radiusKm', String(payload.radiusKm))
      .set('onlyOpen', String(payload.onlyOpen))
      .set('patientLatitude', String(payload.patientLatitude))
      .set('patientLongitude', String(payload.patientLongitude));

    for (const medicationId of payload.medicationIds ?? []) {
      params = params.append('medicationIds', medicationId);
    }

    return this.http
      .get<PharmacyApi[] | ApiArrayWrapper<PharmacyApi>>(`${this.baseUrl}/api/patient/pharmacies/search`, {
        params
      })
      .pipe(map((response) => this.unwrapArray(response).map((item) => this.toPharmacy(item))));
  }

  searchPharmaciesFromScan(
    payload: SearchPharmaciesFromScanPayload
  ): Observable<ReadonlyArray<Pharmacy>> {
    return this.http
      .post<PharmacyApi[] | ApiArrayWrapper<PharmacyApi>>(
        `${this.baseUrl}/api/patient/pharmacies/search-from-scan`,
        {
          radiusKm: payload.radiusKm,
          onlyOpen: payload.onlyOpen,
          medicationLabels: payload.medicationLabels,
          patientLatitude: payload.patientLatitude,
          patientLongitude: payload.patientLongitude
        }
      )
      .pipe(map((response) => this.unwrapArray(response).map((item) => this.toPharmacy(item))));
  }

  getReservations(): Observable<ReadonlyArray<Reservation>> {
    return this.http
      .get<ReservationApi[] | ApiArrayWrapper<ReservationApi>>(`${this.baseUrl}/api/reservations`)
      .pipe(map((response) => this.unwrapArray(response).map((item) => this.toReservation(item))));
  }

  getReservationById(reservationId: string): Observable<Reservation> {
    return this.http
      .get<ReservationApi>(`${this.baseUrl}/api/reservations/${reservationId}`)
      .pipe(map((item) => this.toReservation(item)));
  }

  createReservation(payload: CreateReservationPayload): Observable<Reservation> {
    return this.http
      .post<ReservationApi>(`${this.baseUrl}/api/reservations`, {
        pharmacyId: payload.pharmacyId,
        hasOrdonnance: payload.hasOrdonnance,
        ordonnanceId: payload.ordonnanceId ?? null,
        ordonnanceImageUrl: payload.ordonnanceImageUrl,
        medications: payload.medicaments.map((medication) => ({
          medicationId: medication.medicationId,
          quantity: medication.quantity
        }))
      })
      .pipe(map((item) => this.toReservation(item)));
  }

  updateReservationStatus(reservationId: string, status: ReservationStatus): Observable<Reservation> {
    return this.http
      .patch<ReservationApi>(`${this.baseUrl}/api/reservations/${reservationId}/status`, { status })
      .pipe(map((item) => this.toReservation(item)));
  }

  getNotifications(): Observable<ReadonlyArray<PatientNotification>> {
    return this.http
      .get<NotificationApi[] | ApiArrayWrapper<NotificationApi>>(`${this.baseUrl}/api/notifications`)
      .pipe(map((response) => this.unwrapArray(response).map((item) => toPatientNotificationFromApi(item))));
  }

  markNotificationRead(notificationId: string): Observable<PatientNotification> {
    return this.http
      .patch<NotificationApi>(`${this.baseUrl}/api/notifications/${notificationId}/read`, {})
      .pipe(map((item) => toPatientNotificationFromApi(item)));
  }

  markNotificationUnread(notificationId: string): Observable<PatientNotification> {
    return this.http
      .patch<NotificationApi>(`${this.baseUrl}/api/notifications/${notificationId}/unread`, {})
      .pipe(map((item) => toPatientNotificationFromApi(item)));
  }

  markAllNotificationsRead(): Observable<ReadonlyArray<PatientNotification>> {
    return this.http
      .patch<NotificationApi[] | ApiArrayWrapper<NotificationApi>>(`${this.baseUrl}/api/notifications/read-all`, {})
      .pipe(map((response) => this.unwrapArray(response).map((item) => toPatientNotificationFromApi(item))));
  }

  deleteNotification(notificationId: string): Observable<ReadonlyArray<PatientNotification>> {
    return this.http
      .delete<NotificationApi[] | ApiArrayWrapper<NotificationApi>>(`${this.baseUrl}/api/notifications/${notificationId}`)
      .pipe(map((response) => this.unwrapArray(response).map((item) => toPatientNotificationFromApi(item))));
  }

   extractOrdonnanceFromFile(file: File): Observable<ScanOrdonnanceResult> {
    const formData = new FormData();
    formData.append('imageFile', file);

    return this.http.post<OrdonnanceApi>(`${this.baseUrl}/api/patient/ordonnances`, formData).pipe(
      map((createdOrdonnance) => ({
        ordonnanceId: String(createdOrdonnance.id),
        imageUrl: createdOrdonnance.imageUrl ?? null
      })),
      switchMap((context) =>
        this.http
          .post<OrdonnanceApi>(`${this.baseUrl}/api/patient/ordonnances/${context.ordonnanceId}/extract`, {})
          .pipe(
            map((extracted) => ({
              ordonnanceId: context.ordonnanceId,
              ordonnanceImageUrl: extracted.imageUrl ?? context.imageUrl,
              results: this.toScanResults(extracted)
            }))
          )
      ),
      catchError((error: unknown) =>
        throwError(
          () =>
            new Error(
              this.resolveApiErrorMessage(
                error,
                "Impossible d'analyser l'ordonnance pour le moment. Verifiez la lisibilite de l'image puis reessayez."
              )
            )
        )
      )
    );
  }
  uploadOrdonnanceImage(file: File): Observable<UploadOrdonnanceResult> {
    const formData = new FormData();
    formData.append('imageFile', file);

    return this.http
      .post<OrdonnanceApi>(`${this.baseUrl}/api/patient/ordonnances`, formData)
      .pipe(
        map((createdOrdonnance) => ({
          ordonnanceId: createdOrdonnance.id != null ? String(createdOrdonnance.id) : null,
          ordonnanceImageUrl: createdOrdonnance.imageUrl ?? null
        }))
      );
  }

  getReclamations(): Observable<ReadonlyArray<AdminReclamation>> {
    return this.http
      .get<ReclamationApi[] | ApiArrayWrapper<ReclamationApi>>(`${this.baseUrl}/api/reclamations`)
      .pipe(map((response) => this.unwrapArray(response).map((item) => this.toReclamation(item))));
  }

  submitReclamation(payload: AdminReclamationSubmissionPayload): Observable<AdminReclamation> {
    return this.http
      .post<ReclamationApi>(`${this.baseUrl}/api/reclamations`, payload)
      .pipe(map((item) => this.toReclamation(item)));
  }

  private toProfile(profile: ProfileApi): PatientProfile {
    const buildingNumber = decodeEscapedUnicode(profile.buildingNumber ?? '');
    const street = decodeEscapedUnicode(profile.street ?? '');
    const fallbackAddress = decodeEscapedUnicode(profile.address ?? '');
    const address =
      [buildingNumber, street].filter((value) => value.trim().length > 0).join(' ').trim() ||
      fallbackAddress;

    return {
      firstName: decodeEscapedUnicode(profile.firstName),
      lastName: decodeEscapedUnicode(profile.lastName),
      email: decodeEscapedUnicode(profile.email),
      phone: decodeEscapedUnicode(profile.phone),
      birthDate: decodeEscapedUnicode(profile.birthDate),
      buildingNumber,
      street,
      address,
      city: decodeEscapedUnicode(profile.city),
      postalCode: decodeEscapedUnicode(profile.postalCode),
      latitude: profile.latitude ?? null,
      longitude: profile.longitude ?? null
    };
  }

  private toMedications(payload: MedicationApi[] | ApiArrayWrapper<MedicationApi>): ReadonlyArray<Medication> {
    const medications = this.unwrapArray(payload).map((medication) => ({
      id: String(medication.id),
      name: decodeEscapedUnicode(medication.name),
      dci: decodeEscapedUnicode(medication.dci ?? medication.name),
      dosage: this.formatDosage(medication.dosageAmount, medication.dosageUnit),
      form: this.mapMedicationForm(medication.form),
      generic: Boolean(medication.genericMedicament),
      genericOf: medication.genericOfId != null ? String(medication.genericOfId) : undefined,
      equivalentIds: Array.isArray(medication.allIds)
        ? medication.allIds.map(String)
        : [String(medication.id)]
    }));

    const medicationNameById = new Map(medications.map((medication) => [medication.id, medication.name]));

    return medications.map((medication) => ({
      ...medication,
      genericOf: medication.genericOf ? medicationNameById.get(medication.genericOf) : undefined
    }));
  }

  private toPharmacy(pharmacy: PharmacyApi): Pharmacy {
    return {
      id: String(pharmacy.pharmacyId),
      name: decodeEscapedUnicode(pharmacy.name),
      address: decodeEscapedUnicode(pharmacy.address),
      distance: `${pharmacy.distanceKm.toFixed(1)} km`,
      distanceKm: pharmacy.distanceKm,
      phone: decodeEscapedUnicode(pharmacy.phone),
      openNow: Boolean(pharmacy.open),
      hours: decodeEscapedUnicode(pharmacy.hours) || 'Horaires indisponibles',
      lat: pharmacy.latitude,
      lng: pharmacy.longitude,
      medications: (pharmacy.medications ?? []).map((medication) => ({
        medicationId: String(medication.medicationId),
        medicationName: decodeEscapedUnicode(medication.medicationName ?? ''),
        available: Boolean(medication.available),
        stock: this.mapStockLevel(medication.stock)
      }))
    };
  }

  private mapStockLevel(stock: number | null | undefined): PharmacyStockLevel {
    if (stock == null || stock <= 0) {
      return 'out';
    }

    if (stock <= 3) {
      return 'low';
    }

    return 'high';
  }

  private toReservation(reservation: ReservationApi): Reservation {
    const status = this.toReservationStatus(reservation.status);
    const statusHistory = this.toReservationHistory(status, reservation.createdAt, reservation.statusHistory);

    return {
      id: String(reservation.reservationId),
      pharmacyId: String(reservation.pharmacyId),
      medications: (reservation.medications ?? []).map((medication) => ({
        medicationId: String(medication.medicationId),
        quantity: medication.quantity
      })),
      status,
      createdAt: reservation.createdAt,
      deadline: reservation.expiresAt,
      statusHistory,
      hasOrdonnance: Boolean(reservation.hasOrdonnance),
      ordonnanceImageUrl: reservation.ordonnanceImageUrl ?? null
    };
  }

  private toReservationHistory(
    status: ReservationStatus,
    createdAt: string,
    historyPayload?: ReservationStatusHistoryApi[]
  ): ReadonlyArray<ReservationHistoryEntry> {
    if (Array.isArray(historyPayload) && historyPayload.length > 0) {
      return historyPayload
        .map((entry) => ({
          status: this.toReservationStatus(entry.status),
          date: entry.date,
          note: decodeEscapedUnicode(entry.note)
        }))
        .sort((left, right) => new Date(left.date).getTime() - new Date(right.date).getTime());
    }

    return [{ status, date: createdAt }];
  }

  private toReservationStatus(status: string): ReservationStatus {
    const normalized = status.trim().toLowerCase();

    switch (normalized) {
      case 'confirmed':
        return 'confirmed';
      case 'refused':
        return 'refused';
      case 'cancelled':
        return 'cancelled';
      case 'expired':
        return 'expired';
      case 'retrieved':
        return 'retrieved';
      default:
        return 'pending';
    }
  }

  private toReclamation(reclamation: ReclamationApi): AdminReclamation {
    return {
      id: String(reclamation.id),
      sourceRole: this.normalizeReclamationRole(reclamation.sourceRole),
      senderName: decodeEscapedUnicode(reclamation.senderName),
      senderEmail: decodeEscapedUnicode(reclamation.senderEmail),
      claimType: toReclamationTypeLabel(reclamation.claimType, reclamation.customClaimType),
      message: decodeEscapedUnicode(reclamation.message),
      pharmacyName: decodeEscapedUnicode(reclamation.pharmacyName),
      createdAt: reclamation.createdAt,
      status: this.normalizeReclamationStatus(reclamation.status),
      response: decodeEscapedUnicode(reclamation.response),
      respondedAt: reclamation.respondedAt
    };
  }

  private normalizeReclamationRole(sourceRole: string): AdminReclamation['sourceRole'] {
    const normalized = sourceRole.trim().toLowerCase();

    if (normalized.includes('pharmacien')) {
      return 'pharmacien';
    }

    if (normalized.includes('assistant')) {
      return 'assistant';
    }

    return 'patient';
  }

  private normalizeReclamationStatus(status: string): ReclamationStatus {
    const normalized = this.normalizeText(status);

    if (normalized.includes('cours')) {
      return 'en_cours';
    }

    if (normalized.includes('traitee')) {
      return 'traitee';
    }

    return 'nouvelle';
  }

  private normalizeText(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  private mapMedicationForm(form: string | undefined): string {
    if (!form) {
      return '';
    }

    const key = form.toUpperCase();
    return MEDICATION_FORM_LABELS[key] ?? form;
  }

  private formatDosage(amount?: string, unit?: string): string {
    const normalizedAmount = amount?.trim() ?? '';
    const normalizedUnit = unit?.trim() ?? '';

    if (!normalizedAmount && !normalizedUnit) {
      return '';
    }

    if (!normalizedAmount) {
      return normalizedUnit;
    }

    if (!normalizedUnit) {
      return normalizedAmount;
    }

    return `${normalizedAmount}${normalizedUnit}`;
  }

  private normalizeDosageUnitForApi(value: string): string {
    const normalized = value.trim();

    if (normalized === 'Âµg') {
      return 'ug';
    }

    return normalized;
  }

  private toScanResults(ordonnance: OrdonnanceApi): ReadonlyArray<ScanResult> {
    return (ordonnance.medications ?? []).map((medication) => ({
      id: String(medication.id),
      name: [medication.detectedName, medication.detectedDosage].filter(Boolean).join(' '),
      matched: medication.medicationId != null,
      medicationId: medication.medicationId != null ? String(medication.medicationId) : ''
    }));
  }

  private unwrapArray<T>(payload: T[] | ApiArrayWrapper<T>): T[] {
    if (Array.isArray(payload)) {
      return payload;
    }

    if (Array.isArray(payload.content)) {
      return payload.content;
    }

    if (Array.isArray(payload.data)) {
      return payload.data;
    }

    if (Array.isArray(payload.items)) {
      return payload.items;
    }

    if (Array.isArray(payload.results)) {
      return payload.results;
    }

    return [];
  }
    private resolveApiErrorMessage(error: unknown, fallbackMessage: string): string {
    if (error instanceof HttpErrorResponse) {
      const payload = error.error as ApiErrorPayload | string | null;

      if (typeof payload === 'string' && payload.trim()) {
        return decodeEscapedUnicode(payload);
      }

      if (payload && typeof payload === 'object' && typeof payload.message === 'string' && payload.message.trim()) {
        return decodeEscapedUnicode(payload.message);
      }

      if (typeof error.message === 'string' && error.message.trim()) {
        return decodeEscapedUnicode(error.message);
      }
    }

    if (error instanceof Error && error.message.trim()) {
      return decodeEscapedUnicode(error.message);
    }

    return fallbackMessage;
  }
}
