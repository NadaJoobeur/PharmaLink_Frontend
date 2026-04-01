import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Camera, ChevronRight, LucideAngularModule, Package, Search } from 'lucide-angular';

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { StatusBadgeComponent } from '../../../../shared/components/patient/status-badge/status-badge.component';

@Component({
  selector: 'app-patient-home-page',
  standalone: true,
  imports: [LucideAngularModule, StatusBadgeComponent],
  template: `
    <div class="patient-home">
      <section class="patient-home__header">
        <p>Bonjour,</p>
        <h2>{{ firstName() }}</h2>
      </section>

      <button type="button" class="patient-home__search-btn" (click)="goTo('/patient/search')">
        <lucide-icon [img]="searchIcon" [size]="20" />
        <span>Rechercher un m&eacute;dicament...</span>
      </button>

      <button type="button" class="patient-home__tip" (click)="goTo('/patient/scan')">
        <div class="patient-home__tip-top">
          <div class="patient-home__tip-icon"><lucide-icon [img]="cameraIcon" [size]="20" /></div>
          <div>
            <h3>Le saviez-vous ?</h3>
            <p>
              Scannez votre ordonnance pour trouver automatiquement tous vos m&eacute;dicaments
              et les r&eacute;server en une seule fois.
            </p>
          </div>
        </div>
        <span class="patient-home__tip-cta">
          <lucide-icon [img]="cameraIcon" [size]="14" />
          Scanner maintenant
          <lucide-icon [img]="chevronRightIcon" [size]="14" />
        </span>
      </button>

      @if (activeReservations().length > 0) {
        <section class="patient-home__reservations">
          <div class="patient-home__reservations-head">
            <h3>R&eacute;servations en cours</h3>
            <button type="button" (click)="goTo('/patient/history')">
              Tout voir <lucide-icon [img]="chevronRightIcon" [size]="14" />
            </button>
          </div>

          <div class="patient-home__grid">
            @for (reservation of activeReservations().slice(0, 3); track reservation.id) {
              <button
                type="button"
                class="patient-home__card"
                (click)="goTo('/patient/reservation/' + reservation.id)"
              >
                <div class="patient-home__card-head">
                  <div>
                    <lucide-icon [img]="packageIcon" [size]="16" class="patient-home__pharmacy-icon" />
                    <span>{{ pharmacyName(reservation.pharmacyId) }}</span>
                  </div>
                  <app-status-badge [status]="reservation.status" size="sm" />
                </div>
                <p class="patient-home__meds">
                  @for (medication of reservation.medications; track medication.medicationId; let idx = $index) {
                    <span>{{ medicationName(medication.medicationId) }}@if (idx < reservation.medications.length - 1) {, }</span>
                  }
                </p>
                @if (reservation.status !== 'pending') {
                  <p class="patient-home__deadline">
                    Retrait avant le {{ formatDeadline(reservation.deadline) }}
                  </p>
                }
              </button>
            }
          </div>
        </section>
      }
    </div>
  `,
  styles: [
    `
      .patient-home {
        width: 100%;
        padding: 24px 20px 0;
      }

      .patient-home__header p {
        margin: 0;
        color: #6b7280;
        font-size: 14px;
      }

      .patient-home__header h2 {
        margin: 0;
        color: #111827;
        font-size: 24px;
        font-weight: 600;
      }

      .patient-home__header {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        margin-bottom: 24px;
      }

      .patient-home__search-btn {
        width: 100%;
        margin-bottom: 24px;
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        padding: 14px 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        color: #9ca3af;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        transition: all 0.2s ease;
      }

      .patient-home__tip {
        width: 100%;
        margin-bottom: 32px;
        border: none;
        border-radius: 16px;
        padding: 20px;
        background: linear-gradient(145deg, #0ea5a4, #0b8c8b);
        color: #ffffff;
        text-align: left;
        box-shadow:
          0 10px 15px -3px rgba(0, 0, 0, 0.1),
          0 4px 6px -4px rgba(0, 0, 0, 0.1);
        transition: all 0.2s ease;
      }

      .patient-home__tip-top {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 12px;
      }

      .patient-home__tip-icon {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.2);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .patient-home__tip h3 {
        margin: 0 0 2px;
        font-size: 18px;
        font-weight: 600;
      }

      .patient-home__tip p {
        margin: 0;
        color: rgba(255, 255, 255, 0.85);
        font-size: 14px;
        line-height: 1.625;
      }

      .patient-home__tip-cta {
        margin-left: auto;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.2);
        padding: 8px 12px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 14px;
        backdrop-filter: blur(4px);
        transition: background-color 0.2s ease;
      }

      .patient-home__reservations {
        margin-top: 0;
        margin-bottom: 24px;
      }

      .patient-home__reservations-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .patient-home__reservations-head h3 {
        margin: 0;
        color: #111827;
        font-size: 18px;
        font-weight: 600;
      }

      .patient-home__reservations-head button {
        border: none;
        background: transparent;
        color: #0ea5a4;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        gap: 2px;
      }

      .patient-home__grid {
        margin-top: 12px;
        display: grid;
        grid-template-columns: 1fr;
        gap: 12px;
      }

      .patient-home__card {
        width: 100%;
        border: 1px solid #e5e7eb;
        border-radius: 16px;
        padding: 16px;
        background: #ffffff;
        text-align: left;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        transition: all 0.2s ease;
      }

      .patient-home__card-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
      }

      .patient-home__card-head > div {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: #374151;
        font-size: 14px;
      }

      .patient-home__pharmacy-icon {
        color: #0ea5a4;
      }

      .patient-home__meds {
        margin: 0;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-home__deadline {
        margin: 6px 0 0;
        color: #9ca3af;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 4px;
      }

      @media (min-width: 640px) {
        .patient-home__grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (hover: hover) {
        .patient-home__search-btn:hover,
        .patient-home__card:hover {
          border-color: rgba(14, 165, 164, 0.35);
          box-shadow:
            0 4px 6px -1px rgba(0, 0, 0, 0.1),
            0 2px 4px -2px rgba(0, 0, 0, 0.1);
        }

        .patient-home__tip:hover {
          box-shadow:
            0 20px 25px -5px rgba(0, 0, 0, 0.1),
            0 8px 10px -6px rgba(0, 0, 0, 0.1);
        }

        .patient-home__tip-cta:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      }

      button {
        cursor: pointer;
      }

      .patient-home__search-btn:active,
      .patient-home__card:active {
        background: #f3f4f6;
      }

      .patient-home__tip:active {
        transform: scale(0.98);
      }

      button:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      .patient-home__search-btn span {
        margin: 0;
        font-size: 15px;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientHomePageComponent {
  private readonly router = inject(Router);
  private readonly patientFacade = inject(PatientAppFacade);

  readonly firstName = computed(() => this.patientFacade.userName.split(' ')[0]);
  readonly activeReservations = this.patientFacade.activeReservations;

  protected readonly searchIcon = Search;
  protected readonly cameraIcon = Camera;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly packageIcon = Package;

  goTo(path: string): void {
    void this.router.navigateByUrl(path);
  }

  pharmacyName(pharmacyId: string): string {
    return this.patientFacade.getPharmacyNameById(pharmacyId);
  }

  medicationName(medicationId: string): string {
    return this.patientFacade.getMedicationNameById(medicationId);
  }

  formatDeadline(deadline: string): string {
    return new Date(deadline).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
