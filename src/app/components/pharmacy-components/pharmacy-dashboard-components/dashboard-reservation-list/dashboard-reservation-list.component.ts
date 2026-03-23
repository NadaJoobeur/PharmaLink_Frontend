import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Reservation, ReservationStatus } from '../../../../models/reservation.model';
import {
  getStatusLabel,
  getStatusColor,
  getInitials,
  timeAgo,
  StatusColors
} from '../../../../utils/reservation.utils';

@Component({
  selector: 'app-dashboard-reservation-list',
  standalone: true,
  imports: [],
  templateUrl: './dashboard-reservation-list.component.html',
  styleUrl: './dashboard-reservation-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardReservationListComponent {

  private readonly router = inject(Router);

  readonly reservations: Reservation[] = [
    {
      id:            'RES-001',
      patientName:   'Ahmed Ben Salem',
      patientPhone:  '+216 22 000 001',
      patientEmail:  'ahmed@email.com',
      medications:   [
        { medicationId: 'med-1', name: 'Doliprane 1000mg',   dosage: '1000mg', quantity: 1 },
        { medicationId: 'med-2', name: 'Amoxicilline 500mg', dosage: '500mg',  quantity: 1 },
      ],
      status:        ReservationStatus.EnAttente,
      hasOrdonnance: true,
      notes:         null,
      createdAt:     new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      updatedAt:     new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      confirmedAt:   null,
      expiresAt:     null,
      refusalReason: null,
    },
    {
      id:            'RES-002',
      patientName:   'Fatma Trabelsi',
      patientPhone:  '+216 22 000 002',
      patientEmail:  'fatma@email.com',
      medications:   [
        { medicationId: 'med-3', name: 'Metformine 850mg', dosage: '850mg', quantity: 2 },
      ],
      status:        ReservationStatus.EnAttente,
      hasOrdonnance: false,
      notes:         null,
      createdAt:     new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      updatedAt:     new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      confirmedAt:   null,
      expiresAt:     null,
      refusalReason: null,
    },
    {
      id:            'RES-003',
      patientName:   'Mohamed Chaabane',
      patientPhone:  '+216 22 000 003',
      patientEmail:  'mohamed@email.com',
      medications:   [
        { medicationId: 'med-4', name: 'Ventoline',  dosage: '100mcg', quantity: 1 },
        { medicationId: 'med-5', name: 'Flixotide',  dosage: '125mcg', quantity: 1 },
      ],
      status:        ReservationStatus.EnAttente,
      hasOrdonnance: true,
      notes:         null,
      createdAt:     new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      updatedAt:     new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      confirmedAt:   null,
      expiresAt:     null,
      refusalReason: null,
    },
    {
      id:            'RES-004',
      patientName:   'Sonia Gharbi',
      patientPhone:  '+216 22 000 004',
      patientEmail:  'sonia@email.com',
      medications:   [
        { medicationId: 'med-6', name: 'Levothyrox 100mcg', dosage: '100mcg', quantity: 1 },
      ],
      status:        ReservationStatus.EnAttente,
      hasOrdonnance: false,
      notes:         null,
      createdAt:     new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      updatedAt:     new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      confirmedAt:   null,
      expiresAt:     null,
      refusalReason: null,
    },
    {
      id:            'RES-005',
      patientName:   'Karim Mansouri',
      patientPhone:  '+216 22 000 005',
      patientEmail:  'karim@email.com',
      medications:   [
        { medicationId: 'med-7', name: 'Ibuprofène 400mg', dosage: '400mg', quantity: 2 },
        { medicationId: 'med-8', name: 'Spasfon',          dosage: '80mg',  quantity: 1 },
      ],
      status:        ReservationStatus.EnAttente,
      hasOrdonnance: true,
      notes:         null,
      createdAt:     new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      updatedAt:     new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      confirmedAt:   null,
      expiresAt:     null,
      refusalReason: null,
    },
  ];

  get pendingCount(): number {
    return this.reservations.filter(r => r.status === ReservationStatus.EnAttente).length;
  }

  getMedNames(res: Reservation): string {
    return res.medications.map(m => m.name).join(' · ');
  }

  getStatusColors(res: Reservation): StatusColors {
    return getStatusColor(res.status);
  }

  getInitials    = getInitials;
  getStatusLabel = getStatusLabel;
  timeAgo        = timeAgo;

  navigateToAll(): void {
    this.router.navigate(['/pharmacy/reservations']);
  }

  navigateToDetail(id: string): void {
    this.router.navigate(['/pharmacy/reservations', id]);
  }
}