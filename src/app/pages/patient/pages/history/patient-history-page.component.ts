import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ChevronRight, Clock, Inbox, LucideAngularModule, Package } from 'lucide-angular';

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { ReservationStatus } from '../../../../core/patient/models/reservation.model';
import { StatusBadgeComponent } from '../../../../shared/components/patient/status-badge/status-badge.component';

interface HistoryFilterOption {
  readonly label: string;
  readonly value: ReservationStatus | 'all';
}

@Component({
  selector: 'app-patient-history-page',
  standalone: true,
  imports: [LucideAngularModule, StatusBadgeComponent],
  template: `
    <div class="patient-history">
      <header>
        <h2>Historique</h2>
        <div class="patient-history__filters">
          @for (option of filterOptions; track option.value) {
            <button
              type="button"
              [class.patient-history__filter--active]="selectedFilter() === option.value"
              (click)="selectedFilter.set(option.value)"
            >
              {{ option.label }}
            </button>
          }
        </div>
      </header>

      <section class="patient-history__body">
        @if (filteredReservations().length === 0) {
          <div class="patient-history__empty">
            <span><lucide-icon [img]="inboxIcon" [size]="28" /></span>
            <p>Aucune r&eacute;servation</p>
            <small>
              @if (selectedFilter() === 'all') {
                Vos r&eacute;servations appara&icirc;tront ici
              } @else {
                Aucune r&eacute;servation avec ce statut
              }
            </small>
          </div>
        } @else {
          <div class="patient-history__grid">
            @for (reservation of filteredReservations(); track reservation.id) {
              <button type="button" class="patient-history__card" (click)="openReservation(reservation.id)">
                <div class="patient-history__head">
                  <div>
                    <lucide-icon [img]="packageIcon" [size]="16" />
                    <span>{{ facade.getPharmacyNameById(reservation.pharmacyId) }}</span>
                  </div>
                  <app-status-badge [status]="reservation.status" size="sm" />
                </div>

                <p class="patient-history__meds">
                  @for (medication of reservation.medications; track medication.medicationId; let idx = $index) {
                    <span>
                      {{ facade.getMedicationNameById(medication.medicationId) }} x{{ medication.quantity }}
                      @if (idx < reservation.medications.length - 1) {, }
                    </span>
                  }
                </p>

                <div class="patient-history__foot">
                  <span><lucide-icon [img]="clockIcon" [size]="12" />{{ formatDate(reservation.createdAt) }}</span>
                  <lucide-icon [img]="chevronRightIcon" [size]="16" class="patient-history__arrow" />
                </div>
              </button>
            }
          </div>
        }
      </section>
    </div>
  `,
  styles: [
    `
      .patient-history {
        min-height: 100%;
        background: #f8fffe;
      }

      header {
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 24px 20px 12px;
      }

      header h2 {
        margin: 0;
        color: #111827;
        font-size: 20px;
        font-weight: 500;
      }

      .patient-history__filters {
        margin-top: 12px;
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding: 0 4px 4px;
        margin-left: -4px;
        margin-right: -4px;
        -ms-overflow-style: none;
        scrollbar-width: none;
      }

      .patient-history__filters::-webkit-scrollbar {
        display: none;
      }

      .patient-history__filters button {
        border: none;
        border-radius: 999px;
        background: #f3f4f6;
        color: #374151;
        padding: 6px 14px;
        font-size: 13px;
        white-space: nowrap;
        transition: background-color 0.2s ease, color 0.2s ease;
      }

      .patient-history__filter--active {
        background: #0ea5a4 !important;
        color: #ffffff !important;
      }

      .patient-history__body {
        padding: 16px 20px 0;
      }

      .patient-history__empty {
        padding: 64px 0;
        display: grid;
        justify-items: center;
        text-align: center;
      }

      .patient-history__empty span {
        width: 64px;
        height: 64px;
        border-radius: 999px;
        background: #f3f4f6;
        color: #9ca3af;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 16px;
      }

      .patient-history__empty p {
        margin: 0 0 4px;
        color: #374151;
      }

      .patient-history__empty small {
        color: #6b7280;
        font-size: 14px;
      }

      .patient-history__grid {
        display: grid;
        gap: 12px;
      }

      .patient-history__card {
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        padding: 16px;
        text-align: left;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        transition: all 0.2s ease;
      }

      .patient-history__head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
      }

      .patient-history__head > div {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: #374151;
        font-size: 14px;
      }

      .patient-history__head > div lucide-icon {
        color: #0ea5a4;
      }

      .patient-history__meds {
        margin: 8px 0 6px;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-history__foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .patient-history__foot span {
        color: #9ca3af;
        font-size: 12px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .patient-history__arrow {
        color: #d1d5db;
      }

      @media (min-width: 640px) {
        .patient-history__grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      button {
        cursor: pointer;
      }

      button:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      @media (hover: hover) {
        .patient-history__card:hover {
          border-color: rgba(14, 165, 164, 0.35);
          box-shadow:
            0 4px 6px -1px rgba(0, 0, 0, 0.1),
            0 2px 4px -2px rgba(0, 0, 0, 0.1);
        }

        .patient-history__filters button:not(.patient-history__filter--active):hover {
          background: #e5e7eb;
        }
      }

      .patient-history__card:active {
        background: #f3f4f6;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientHistoryPageComponent {
  readonly facade = inject(PatientAppFacade);
  private readonly router = inject(Router);

  readonly selectedFilter = signal<ReservationStatus | 'all'>('all');

  readonly filterOptions: ReadonlyArray<HistoryFilterOption> = [
    { label: 'Toutes', value: 'all' },
    { label: 'En cours', value: 'pending' },
    { label: 'Confirm\u00e9es', value: 'confirmed' },
    { label: 'R\u00e9cup\u00e9r\u00e9es', value: 'retrieved' },
    { label: 'Expir\u00e9es', value: 'expired' }
  ];

  readonly filteredReservations = computed(() => {
    const filter = this.selectedFilter();
    if (filter === 'all') {
      return this.facade.reservations();
    }

    return this.facade.reservations().filter((reservation) => reservation.status === filter);
  });

  protected readonly packageIcon = Package;
  protected readonly clockIcon = Clock;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly inboxIcon = Inbox;

  openReservation(reservationId: string): void {
    void this.router.navigate(['/patient/reservation', reservationId]);
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }
}
