import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ReservationStatus } from '../../shared/models/reservation-workflow.model';
import { StatutReservation } from '../../pharmacy/reservations/models/pharmacy-reservation.model';
import { AdminReservation } from '../models/admin-reservation.model';
import { AdminUserSummary } from '../models/admin-user-summary.model';
import { Pharmacy } from '../models/pharmacy.model';
import { AdminReclamation } from '../models/reclamation-management.model';
import { AdminReservationRecord } from '../models/reservation-management.model';
import { AppUser, UserRole } from '../models/user.model';
import { PharmacyValidationRepository } from './pharmacy-validation.repository';
import { ReclamationManagementRepository } from './reclamation-management.repository';
import { ReservationManagementRepository } from './reservation-management.repository';
import { UserManagementRepository } from './user-management.repository';

@Injectable({ providedIn: 'root' })
export class AdminDashboardRepository {
  private readonly pharmacyValidationRepository = inject(PharmacyValidationRepository);
  private readonly reclamationManagementRepository = inject(ReclamationManagementRepository);
  private readonly reservationManagementRepository = inject(ReservationManagementRepository);
  private readonly userManagementRepository = inject(UserManagementRepository);

  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return this.pharmacyValidationRepository.getPharmacies();
  }

  getUserSummaries(): Observable<ReadonlyArray<AdminUserSummary>> {
    return this.userManagementRepository.getUsers({ search: '', role: null }).pipe(
      map((response) => response.users)
    );
  }

  getUsers(): Observable<ReadonlyArray<AppUser>> {
    return this.getUserSummaries().pipe(map((users) => users.map((user) => this.toAppUser(user))));
  }

  getActiveReclamations(): Observable<ReadonlyArray<AdminReclamation>> {
    return this.reclamationManagementRepository
      .getAll()
      .pipe(map((reclamations) => reclamations.filter((reclamation) => reclamation.status !== 'traitee')));
  }

  getEnAttenteReservations(): Observable<ReadonlyArray<AdminReservationRecord>> {
    return this.getAllReservations().pipe(
      map((reservations) =>
        reservations.filter((reservation) => reservation.status === ReservationStatus.EnAttente)
      )
    );
  }

  getAllReservations(): Observable<ReadonlyArray<AdminReservationRecord>> {
    return this.reservationManagementRepository.getAll().pipe(
      map((reservations) => reservations.map((reservation) => this.toStatisticsReservation(reservation)))
    );
  }

  getAllReclamations(): Observable<ReadonlyArray<AdminReclamation>> {
    return this.reclamationManagementRepository.getAll();
  }

  private toAppUser(user: AdminUserSummary): AppUser {
    return {
      id: String(user.id),
      prenom: user.prenom,
      nom: user.nom,
      email: user.email,
      telephone: user.telephone ?? undefined,
      role: this.toUserRole(user.role),
      createdAt: user.dateInscription,
      isActive: this.isUserActive(user)
    };
  }

  private toUserRole(role: AdminUserSummary['role']): UserRole {
    switch (role) {
      case 'ADMIN':
        return 'admin';
      case 'PATIENT':
        return 'patient';
      case 'PHARMACIEN':
        return 'pharmacien';
      case 'ASSISTANT':
      default:
        return 'assistant';
    }
  }

  private isUserActive(user: AdminUserSummary): boolean {
    return (
      user.displayStatus === 'ACTIF' ||
      user.statut === 'ACTIF' ||
      user.statutAssistant === 'ACTIVE'
    );
  }

  private toStatisticsReservation(reservation: AdminReservation): AdminReservationRecord {
    return {
      id: reservation.id,
      patientName: reservation.nomPatient,
      patientPhone: reservation.telephonePatient ?? '',
      patientEmail: reservation.emailPatient ?? '',
      medications: reservation.medicaments.map((medicament) => ({
        medicationId: medicament.medicamentId,
        name: medicament.nom,
        dosage: medicament.dosage ?? '',
        quantity: medicament.quantite
      })),
      status: this.toReservationStatus(reservation.statut),
      hasOrdonnance: reservation.hasOrdonnance,
      notes: reservation.motifRefus,
      createdAt: reservation.createdAt,
      updatedAt: reservation.updatedAt,
      confirmedAt: reservation.confirmedAt,
      expiresAt: reservation.expiresAt,
      refusalReason: reservation.motifRefus,
      pharmacyId: reservation.pharmacyId,
      pharmacyName: reservation.pharmacyName,
      pharmacyCity: reservation.pharmacyCity?.trim() || 'Ville inconnue'
    };
  }

  private toReservationStatus(status: StatutReservation): ReservationStatus {
    switch (status) {
      case StatutReservation.EnAttente:
        return ReservationStatus.EnAttente;
      case StatutReservation.Confirmee:
        return ReservationStatus.Confirmee;
      case StatutReservation.Refusee:
        return ReservationStatus.Refusee;
      case StatutReservation.Recuperee:
        return ReservationStatus.Recuperee;
      case StatutReservation.Expiree:
        return ReservationStatus.Expiree;
      case StatutReservation.Annulee:
        return ReservationStatus.Annulee;
      default:
        return ReservationStatus.EnAttente;
    }
  }
}

