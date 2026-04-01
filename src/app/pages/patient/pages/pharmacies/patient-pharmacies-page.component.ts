import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  ArrowLeft,
  Clock,
  List,
  LucideAngularModule,
  Map,
  MapPin,
  Navigation,
  Phone
} from 'lucide-angular';

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { PharmacyMapComponent } from '../../../../shared/components/patient/pharmacy-map/pharmacy-map.component';

@Component({
  selector: 'app-patient-pharmacies-page',
  standalone: true,
  imports: [LucideAngularModule, PharmacyMapComponent],
  template: `
    <div class="patient-pharmacies">
      <header class="patient-pharmacies__head">
        <div class="patient-pharmacies__top-row">
          <button type="button" (click)="goBack()"><lucide-icon [img]="arrowLeftIcon" [size]="22" /></button>
          <h3>Pharmacies proches</h3>
          <div class="patient-pharmacies__toggle">
            <button type="button" [class.patient-pharmacies__toggle--active]="viewMode() === 'list'" (click)="viewMode.set('list')">
              <lucide-icon [img]="listIcon" [size]="16" />
            </button>
            <button type="button" [class.patient-pharmacies__toggle--active]="viewMode() === 'map'" (click)="viewMode.set('map')">
              <lucide-icon [img]="mapIcon" [size]="16" />
            </button>
          </div>
        </div>

        <div class="patient-pharmacies__radius">
          <div>
            <p>Rayon de recherche</p>
            <span>{{ selectedRadiusKm() }} km</span>
          </div>
          <input type="range" min="1" max="10" step="1" [value]="selectedRadiusKm()" (input)="selectedRadiusKm.set(+$any($event.target).value)" />
          <div class="patient-pharmacies__scale"><span>1 km</span><span>10 km</span></div>
        </div>
      </header>

      @if (viewMode() === 'list') {
        <section class="patient-pharmacies__list-view">
          <p>
            {{ filteredPharmacies().length }} pharmacie@if (filteredPharmacies().length > 1) {s}
            dans un rayon de {{ selectedRadiusKm() }} km
          </p>

          <div class="patient-pharmacies__grid">
            @for (pharmacy of filteredPharmacies(); track pharmacy.id) {
              <article class="patient-pharmacies__card">
                <div class="patient-pharmacies__card-head">
                  <div>
                    <h4>{{ pharmacy.name }}</h4>
                    <p><lucide-icon [img]="mapPinIcon" [size]="13" />{{ pharmacy.distance }}</p>
                  </div>
                  <span [class.patient-pharmacies__state--open]="pharmacy.openNow">
                    <lucide-icon [img]="clockIcon" [size]="10" />
                    {{ pharmacy.openNow ? 'Ouvert' : 'Ferme' }}
                  </span>
                </div>

                <p class="patient-pharmacies__address">{{ pharmacy.address }}</p>
                <p class="patient-pharmacies__line"><lucide-icon [img]="clockIcon" [size]="13" />{{ pharmacy.hours }}</p>
                <p class="patient-pharmacies__line"><lucide-icon [img]="phoneIcon" [size]="13" />{{ pharmacy.phone }}</p>

                <div class="patient-pharmacies__actions">
                  <button type="button" class="patient-pharmacies__reserve" (click)="reserve(pharmacy.id)">Reserver ici</button>
                  <button type="button" class="patient-pharmacies__navigate" aria-label="Navigate to pharmacy">
                    <lucide-icon [img]="navigationIcon" [size]="18" />
                  </button>
                </div>
              </article>
            }
          </div>
        </section>
      } @else {
        <section class="patient-pharmacies__map-view">
          <app-pharmacy-map
            [pharmacies]="filteredPharmacies()"
            [medications]="facade.medications"
            [selectedMedicationIds]="[]"
            [selectedPharmacyId]="selectedPharmacyId()"
            (selectPharmacy)="onMapSelect($event.pharmacyId, $event.availableMedicationIds)"
          />
        </section>
      }
    </div>
  `,
  styles: [
    `
      .patient-pharmacies {
        min-height: 100%;
        background: #f8fffe;
      }

      .patient-pharmacies__head {
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 16px;
        position: sticky;
        top: 56px;
        z-index: 10;
      }

      .patient-pharmacies__top-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .patient-pharmacies__top-row > button {
        border: none;
        background: transparent;
        color: #374151;
        width: 36px;
        height: 36px;
        margin-left: -6px;
      }

      .patient-pharmacies__top-row h3 {
        margin: 0;
        flex: 1;
        color: #111827;
        font-size: 18px;
      }

      .patient-pharmacies__toggle {
        border-radius: 12px;
        background: #f3f4f6;
        padding: 2px;
        display: inline-flex;
        gap: 2px;
      }

      .patient-pharmacies__toggle button {
        border: none;
        border-radius: 10px;
        background: transparent;
        width: 34px;
        height: 32px;
        color: #6b7280;
      }

      .patient-pharmacies__toggle--active {
        background: #ffffff !important;
        color: #0ea5a4 !important;
      }

      .patient-pharmacies__radius {
        margin-top: 12px;
      }

      .patient-pharmacies__radius > div {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .patient-pharmacies__radius p {
        margin: 0;
        color: #6b7280;
        font-size: 12px;
      }

      .patient-pharmacies__radius span {
        color: #0ea5a4;
        font-size: 13px;
      }

      .patient-pharmacies__radius input[type='range'] {
        margin-top: 8px;
        width: 100%;
        accent-color: #0ea5a4;
      }

      .patient-pharmacies__scale {
        margin-top: 4px;
        display: flex;
        justify-content: space-between;
        color: #9ca3af;
        font-size: 11px;
      }

      .patient-pharmacies__list-view {
        padding: 16px 20px 24px;
      }

      .patient-pharmacies__list-view > p {
        margin: 0 0 12px;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-pharmacies__grid {
        display: grid;
        gap: 12px;
      }

      .patient-pharmacies__card {
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        padding: 16px;
      }

      .patient-pharmacies__card-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
      }

      .patient-pharmacies__card-head h4 {
        margin: 0;
        color: #111827;
        font-size: 15px;
      }

      .patient-pharmacies__card-head p {
        margin: 4px 0 0;
        color: #6b7280;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }

      .patient-pharmacies__card-head > span {
        border-radius: 999px;
        background: #fee2e2;
        color: #dc2626;
        padding: 2px 8px;
        display: inline-flex;
        gap: 4px;
        align-items: center;
        font-size: 11px;
      }

      .patient-pharmacies__state--open {
        background: #dcfce7 !important;
        color: #16a34a !important;
      }

      .patient-pharmacies__address {
        margin: 8px 0;
        color: #9ca3af;
        font-size: 12px;
      }

      .patient-pharmacies__line {
        margin: 0 0 6px;
        color: #6b7280;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }

      .patient-pharmacies__actions {
        margin-top: 8px;
        display: flex;
        gap: 8px;
      }

      .patient-pharmacies__reserve {
        flex: 1;
        border: none;
        border-radius: 12px;
        background: #0ea5a4;
        color: #ffffff;
        padding: 10px;
        font-size: 14px;
      }

      .patient-pharmacies__navigate {
        width: 42px;
        border-radius: 12px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        color: #6b7280;
      }

      .patient-pharmacies__map-view {
        padding: 16px;
      }

      @media (min-width: 640px) {
        .patient-pharmacies__grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (min-width: 768px) {
        .patient-pharmacies__head {
          top: 0;
        }
      }

      button {
        cursor: pointer;
      }

      button:focus-visible,
      input:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      @media (hover: hover) {
        .patient-pharmacies__card:hover {
          border-color: rgba(14, 165, 164, 0.35);
          box-shadow: 0 10px 20px rgba(15, 23, 42, 0.08);
        }
      }

      .patient-pharmacies__card:active {
        transform: scale(0.996);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientPharmaciesPageComponent {
  readonly facade = inject(PatientAppFacade);
  private readonly router = inject(Router);

  readonly viewMode = signal<'list' | 'map'>('list');
  readonly selectedRadiusKm = signal(5);
  readonly selectedPharmacyId = signal<string | null>(null);

  readonly filteredPharmacies = computed(() =>
    this.facade.pharmacies.filter((pharmacy) => pharmacy.distanceKm <= this.selectedRadiusKm())
  );

  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly listIcon = List;
  protected readonly mapIcon = Map;
  protected readonly mapPinIcon = MapPin;
  protected readonly clockIcon = Clock;
  protected readonly phoneIcon = Phone;
  protected readonly navigationIcon = Navigation;

  goBack(): void {
    void this.router.navigateByUrl('/patient/home');
  }

  reserve(pharmacyId: string): void {
    void this.router.navigate(['/patient/reserve', pharmacyId]);
  }

  onMapSelect(pharmacyId: string, medicationIds: ReadonlyArray<string>): void {
    this.selectedPharmacyId.set(pharmacyId);
    void this.router.navigate(['/patient/reserve', pharmacyId], {
      state: { medicationIds }
    });
  }
}
