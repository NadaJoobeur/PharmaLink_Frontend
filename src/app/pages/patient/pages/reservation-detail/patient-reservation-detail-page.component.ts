import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import {
  AlertTriangle,
  ArrowLeft,
  FileText,
  LucideAngularModule,
  MapPin,
  Navigation,
  Phone,
  Pill,
  X
} from 'lucide-angular';
import { map } from 'rxjs';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { ReservationStatus } from '../../../../../core/patient/models/reservation.model';
import { ReservationOrdonnanceViewerComponent } from '../../../../shared/components/reservation-ordonnance-viewer/reservation-ordonnance-viewer.component';
import { StatusBadgeComponent } from '../../../../shared/components/patient/status-badge/status-badge.component';

@Component({
  selector: 'app-patient-reservation-detail-page',
  standalone: true,
  imports: [LucideAngularModule, StatusBadgeComponent, ReservationOrdonnanceViewerComponent],
  templateUrl: './patient-reservation-detail-page.component.html',
  styleUrl: './patient-reservation-detail-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientReservationDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  readonly facade = inject(PatientAppFacade);
  readonly showCancelModal = signal(false);

  readonly reservationId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('reservationId') ?? '')),
    { initialValue: '' }
  );

  readonly reservation = computed(() => this.facade.getReservationById(this.reservationId()));
  readonly pharmacy = computed(() => {
    const reservation = this.reservation();
    return reservation ? this.facade.getPharmacyById(reservation.pharmacyId) : undefined;
  });

  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly fileTextIcon = FileText;
  protected readonly mapPinIcon = MapPin;
  protected readonly phoneIcon = Phone;
  protected readonly navigationIcon = Navigation;
  protected readonly warningIcon = AlertTriangle;
  protected readonly pillIcon = Pill;
  protected readonly closeIcon = X;

  goBack(): void {
    history.back();
  }

  medicationLabel(medicationId: string): string {
    const medication = this.facade.getMedicationById(medicationId);
    if (!medication) {
      return '';
    }

    return `${medication.dci} - ${medication.dosage}`;
  }

  canCancel(status: ReservationStatus): boolean {
    return status === 'pending' || status === 'confirmed';
  }

  cancelReservation(): void {
    const reservation = this.reservation();
    if (!reservation) {
      return;
    }

    this.facade.updateReservationStatus(reservation.id, 'cancelled');
    this.showCancelModal.set(false);
  }

  statusLabel(status: ReservationStatus): string {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'confirmed':
        return 'Confirm\u00e9e';
      case 'refused':
        return 'Refus\u00e9e';
      case 'cancelled':
        return 'Annul\u00e9e';
      case 'expired':
        return 'Expir\u00e9e';
      case 'retrieved':
        return 'R\u00e9cup\u00e9r\u00e9e';
      default:
        return status;
    }
  }

  formatDeadline(deadline: string): string {
    return new Date(deadline).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatTimelineDate(value: string): string {
    return new Date(value).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
