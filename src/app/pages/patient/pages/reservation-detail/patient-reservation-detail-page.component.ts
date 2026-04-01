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

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { ReservationStatus } from '../../../../core/patient/models/reservation.model';
import { StatusBadgeComponent } from '../../../../shared/components/patient/status-badge/status-badge.component';

@Component({
  selector: 'app-patient-reservation-detail-page',
  standalone: true,
  imports: [LucideAngularModule, StatusBadgeComponent],
  template: `
    @if (reservation(); as reservation) {
      <div class="patient-detail">
        <header>
          <button type="button" (click)="goBack()" aria-label="Retour">
            <lucide-icon [img]="arrowLeftIcon" [size]="22" />
          </button>
          <h3>Detail reservation</h3>
        </header>

        <section class="patient-detail__body">
          <div class="patient-detail__status">
            <app-status-badge [status]="reservation.status" />
            @if (reservation.hasOrdonnance) {
              <span>
                <lucide-icon [img]="fileTextIcon" [size]="11" />
                Ordonnance
              </span>
            }
          </div>

          @if (pharmacy(); as pharmacy) {
            <article class="patient-detail__card">
              <div class="patient-detail__card-top">
                <span><lucide-icon [img]="mapPinIcon" [size]="18" /></span>
                <div>
                  <h4>{{ pharmacy.name }}</h4>
                  <p>{{ pharmacy.address }}</p>
                  <small><lucide-icon [img]="phoneIcon" [size]="12" />{{ pharmacy.phone }}</small>
                </div>
                <button type="button" aria-label="Open navigation">
                  <lucide-icon [img]="navigationIcon" [size]="16" />
                </button>
              </div>
            </article>
          }

          @if (reservation.status === 'confirmed') {
            <article class="patient-detail__warning">
              <lucide-icon [img]="warningIcon" [size]="18" />
              <p>Retrait avant le <strong>{{ formatDeadline(reservation.deadline) }}</strong></p>
            </article>
          }

          @if (reservation.status === 'expired') {
            <article class="patient-detail__warning">
              <lucide-icon [img]="warningIcon" [size]="18" />
              <p>Cette reservation a expire.</p>
            </article>
          }

          <h4 class="patient-detail__section">Medicaments</h4>
          <div class="patient-detail__meds">
            @for (medication of reservation.medications; track medication.medicationId) {
              <article>
                <span><lucide-icon [img]="pillIcon" [size]="18" /></span>
                <div>
                  <p>{{ facade.getMedicationNameById(medication.medicationId) }}</p>
                  <small>{{ medicationLabel(medication.medicationId) }}</small>
                </div>
                <strong>x{{ medication.quantity }}</strong>
              </article>
            }
          </div>

          <h4 class="patient-detail__section">Historique</h4>
          <article class="patient-detail__timeline">
            @for (entry of reservation.statusHistory; track entry.date + entry.status; let last = $last) {
              <div class="patient-detail__timeline-row">
                <span [class.patient-detail__timeline-dot--last]="last"></span>
                <div>
                  <p>{{ statusLabel(entry.status) }}</p>
                  @if (entry.note) {
                    <small>{{ entry.note }}</small>
                  }
                  <small>{{ formatTimelineDate(entry.date) }}</small>
                </div>
              </div>
            }
          </article>

          @if (canCancel(reservation.status)) {
            <button type="button" class="patient-detail__cancel" (click)="showCancelModal.set(true)">
              Annuler la reservation
            </button>
          }
        </section>

        @if (showCancelModal()) {
          <div class="patient-detail__modal-wrap" (click)="showCancelModal.set(false)">
            <section class="patient-detail__modal" (click)="$event.stopPropagation()">
              <div class="patient-detail__modal-head">
                <h3>Annuler la reservation ?</h3>
                <button type="button" (click)="showCancelModal.set(false)">
                  <lucide-icon [img]="closeIcon" [size]="20" />
                </button>
              </div>
              <p>Cette action est irreversible. La pharmacie sera informee de l'annulation.</p>
              <div class="patient-detail__modal-actions">
                <button type="button" (click)="showCancelModal.set(false)">Non, garder</button>
                <button type="button" (click)="cancelReservation()">Oui, annuler</button>
              </div>
            </section>
          </div>
        }
      </div>
    } @else {
      <div class="patient-detail-empty">
        <p>Reservation introuvable</p>
      </div>
    }
  `,
  styles: [
    `
      .patient-detail {
        min-height: 100%;
        background: #f8fffe;
      }

      header {
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      header button {
        border: none;
        background: transparent;
        width: 36px;
        height: 36px;
        margin-left: -6px;
        color: #374151;
      }

      header h3 {
        margin: 0;
        color: #111827;
        font-size: 20px;
      }

      .patient-detail__body {
        padding: 16px 20px 28px;
      }

      .patient-detail__status {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;
      }

      .patient-detail__status > span {
        border-radius: 999px;
        background: #dbeafe;
        color: #2563eb;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        font-size: 11px;
      }

      .patient-detail__card {
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        padding: 14px;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
      }

      .patient-detail__card-top {
        display: flex;
        align-items: flex-start;
        gap: 10px;
      }

      .patient-detail__card-top > span {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        background: #f0fdfa;
        color: #0ea5a4;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .patient-detail__card-top h4 {
        margin: 0;
        color: #111827;
        font-size: 15px;
      }

      .patient-detail__card-top p {
        margin: 4px 0;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-detail__card-top small {
        color: #6b7280;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }

      .patient-detail__card-top button {
        margin-left: auto;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        background: #ffffff;
        color: #6b7280;
        width: 36px;
        height: 36px;
      }

      .patient-detail__warning {
        margin-top: 12px;
        border-radius: 16px;
        background: #fef3c7;
        color: #92400e;
        padding: 14px;
        display: flex;
        gap: 10px;
      }

      .patient-detail__warning p {
        margin: 0;
        font-size: 13px;
      }

      .patient-detail__section {
        margin: 18px 0 10px;
        color: #111827;
        font-size: 17px;
      }

      .patient-detail__meds {
        display: grid;
        gap: 8px;
      }

      .patient-detail__meds article {
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        padding: 14px;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .patient-detail__meds article > span {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        background: #f0fdfa;
        color: #0ea5a4;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-detail__meds p {
        margin: 0;
        color: #111827;
        font-size: 14px;
      }

      .patient-detail__meds small {
        color: #6b7280;
        font-size: 12px;
      }

      .patient-detail__meds strong {
        margin-left: auto;
        color: #6b7280;
        font-size: 14px;
      }

      .patient-detail__timeline {
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        padding: 14px;
      }

      .patient-detail__timeline-row {
        display: flex;
        gap: 10px;
        position: relative;
        padding-bottom: 14px;
      }

      .patient-detail__timeline-row:last-child {
        padding-bottom: 0;
      }

      .patient-detail__timeline-row > span {
        width: 12px;
        height: 12px;
        border-radius: 999px;
        background: #0ea5a4;
        margin-top: 4px;
        flex-shrink: 0;
        box-shadow: 0 0 0 3px rgba(14, 165, 164, 0.15);
      }

      .patient-detail__timeline-row > span::after {
        content: '';
        position: absolute;
        left: 5px;
        top: 18px;
        width: 2px;
        height: calc(100% - 6px);
        background: #e5e7eb;
      }

      .patient-detail__timeline-dot--last::after {
        display: none;
      }

      .patient-detail__timeline p {
        margin: 0;
        color: #111827;
        font-size: 14px;
      }

      .patient-detail__timeline small {
        display: block;
        color: #6b7280;
        font-size: 12px;
        margin-top: 2px;
      }

      .patient-detail__cancel {
        width: 100%;
        margin-top: 18px;
        border: 1px solid rgba(220, 38, 38, 0.3);
        border-radius: 12px;
        background: #ffffff;
        color: #dc2626;
        padding: 12px;
      }

      .patient-detail__modal-wrap {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.4);
        z-index: 60;
        display: flex;
        align-items: flex-end;
        justify-content: center;
      }

      .patient-detail__modal {
        width: 100%;
        max-width: 520px;
        border-radius: 24px 24px 0 0;
        background: #ffffff;
        padding: 20px;
      }

      .patient-detail__modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .patient-detail__modal-head h3 {
        margin: 0;
        color: #111827;
        font-size: 20px;
      }

      .patient-detail__modal-head button {
        border: none;
        background: transparent;
        width: 32px;
        height: 32px;
        color: #6b7280;
      }

      .patient-detail__modal p {
        margin: 12px 0 0;
        color: #6b7280;
        font-size: 14px;
      }

      .patient-detail__modal-actions {
        margin-top: 16px;
        display: flex;
        gap: 10px;
      }

      .patient-detail__modal-actions button {
        flex: 1;
        border-radius: 12px;
        padding: 12px;
      }

      .patient-detail__modal-actions button:first-child {
        border: 1px solid #e5e7eb;
        background: #ffffff;
        color: #374151;
      }

      .patient-detail__modal-actions button:last-child {
        border: none;
        background: #dc2626;
        color: #ffffff;
      }

      .patient-detail-empty {
        min-height: 320px;
        display: grid;
        place-items: center;
        color: #6b7280;
      }

      button {
        cursor: pointer;
      }

      button:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      @media (min-width: 640px) {
        .patient-detail__modal-wrap {
          align-items: center;
          padding: 16px;
        }

        .patient-detail__modal {
          border-radius: 20px;
        }
      }
    `
  ],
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
        return 'Confirmee';
      case 'refused':
        return 'Refusee';
      case 'cancelled':
        return 'Annulee';
      case 'expired':
        return 'Expiree';
      case 'retrieved':
        return 'Recuperee';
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
