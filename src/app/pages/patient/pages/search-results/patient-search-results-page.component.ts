import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  List,
  LucideAngularModule,
  MapPin,
  SlidersHorizontal
} from 'lucide-angular';

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { Pharmacy } from '../../../../core/patient/models/pharmacy.model';
import { PharmacyMapComponent } from '../../../../shared/components/patient/pharmacy-map/pharmacy-map.component';

@Component({
  selector: 'app-patient-search-results-page',
  standalone: true,
  imports: [LucideAngularModule, PharmacyMapComponent],
  template: `
    <div class="patient-results">
      <header class="patient-results__head">
        <div class="patient-results__top-row">
          <button type="button" class="patient-results__back" (click)="goBack()">
            <lucide-icon [img]="arrowLeftIcon" [size]="22" />
          </button>
          <div>
            <h3>Pharmacies proches</h3>
            <p>
              @if (selectedMedicationsView().length > 0) {
                @for (medication of selectedMedicationsView(); track medication.id; let idx = $index) {
                  <span>{{ medication.name }}@if (idx < selectedMedicationsView().length - 1) {, }</span>
                }
              } @else {
                Tous les m\u00e9dicaments
              }
            </p>
          </div>
          <button
            type="button"
            class="patient-results__filters-toggle"
            [class.patient-results__filters-toggle--active]="showFilters()"
            (click)="toggleFilters()"
          >
            <lucide-icon [img]="filtersIcon" [size]="18" />
          </button>
        </div>

        @if (showFilters()) {
          <div class="patient-results__filters">
            <div>
              <div class="patient-results__label-row">
                <p>Rayon de recherche</p>
                <span>{{ radiusKm() }} km</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                [value]="radiusKm()"
                [style.background]="rangeTrack()"
                (input)="onRadiusInput($event)"
              />
              <div class="patient-results__scale"><span>1 km</span><span>10 km</span></div>
            </div>

            <button
              type="button"
              class="patient-results__open-filter"
              [class.patient-results__open-filter--active]="onlyOpen()"
              (click)="toggleOnlyOpen()"
            >
              Ouvertes maintenant
            </button>
          </div>
        }
      </header>

      <section class="patient-results__map">
        <app-pharmacy-map
          [pharmacies]="filteredPharmacies()"
          [medications]="facade.medications"
          [selectedMedicationIds]="facade.selectedMedications()"
          (selectPharmacy)="onMapPharmacySelected($event.pharmacyId, $event.availableMedicationIds)"
        />
      </section>

      <section class="patient-results__list">
        <div class="patient-results__list-head">
          <lucide-icon [img]="listIcon" [size]="14" />
          <p>
            {{ filteredPharmacies().length }} pharmacie@if (filteredPharmacies().length > 1) {s} trouv\u00e9e@if (filteredPharmacies().length > 1) {s}
          </p>
        </div>

        @if (filteredPharmacies().length === 0) {
          <div class="patient-results__empty">
            <span><lucide-icon [img]="mapPinIcon" [size]="28" /></span>
            <p>Aucune pharmacie trouv\u00e9e</p>
            <small>Essayez d'\u00e9largir le rayon de recherche</small>
          </div>
        } @else {
          <div class="patient-results__grid">
            @for (pharmacy of filteredPharmacies(); track pharmacy.id) {
              <button
                type="button"
                class="patient-results__card"
                (click)="openReserve(pharmacy.id, availableMedIds(pharmacy))"
              >
                <div class="patient-results__card-head">
                  <div>
                    <h4>{{ pharmacy.name }}</h4>
                    <p>
                      <lucide-icon [img]="mapPinIcon" [size]="13" />
                      <span>{{ pharmacy.distance }}</span>
                    </p>
                  </div>
                  <span [class.patient-results__state--open]="pharmacy.openNow">
                    <lucide-icon [img]="clockIcon" [size]="10" />
                    {{ pharmacy.openNow ? 'Ouvert' : 'Ferm\u00e9' }}
                  </span>
                </div>

                <p class="patient-results__address">{{ pharmacy.address }}</p>

                @if (availableMedIds(pharmacy).length > 0) {
                  <div class="patient-results__available-meds">
                    @for (medicationId of availableMedIds(pharmacy); track medicationId) {
                      <span>
                        <lucide-icon [img]="checkIcon" [size]="11" />
                        {{ facade.getMedicationNameById(medicationId) }}
                      </span>
                    }
                  </div>
                }

                <div class="patient-results__card-foot">
                  <span>
                    <lucide-icon [img]="clockIcon" [size]="12" />
                    {{ pharmacy.hours }}
                  </span>
                  <span>
                    R\u00e9server <lucide-icon [img]="chevronRightIcon" [size]="14" />
                  </span>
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
      .patient-results {
        min-height: 100%;
        background: #f8fffe;
      }

      .patient-results__head {
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 16px;
        position: sticky;
        top: 56px;
        z-index: 10;
      }

      .patient-results__top-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .patient-results__back {
        border: none;
        background: transparent;
        color: #374151;
        width: 36px;
        height: 36px;
        margin-left: -6px;
        border-radius: 12px;
        transition: background-color 0.2s ease;
      }

      .patient-results__top-row h3 {
        margin: 0;
        color: #111827;
        font-size: 18px;
      }

      .patient-results__top-row p {
        margin: 2px 0 0;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-results__top-row > div {
        flex: 1;
        min-width: 0;
      }

      .patient-results__filters-toggle {
        border-radius: 12px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        color: #374151;
        width: 40px;
        height: 40px;
        transition: all 0.2s ease;
      }

      .patient-results__filters-toggle--active {
        color: #0ea5a4;
        border-color: #0ea5a4;
        background: #f0fdfa;
      }

      .patient-results__filters {
        margin-top: 10px;
        display: grid;
        gap: 12px;
      }

      .patient-results__label-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
      }

      .patient-results__label-row p {
        margin: 0;
        color: #6b7280;
        font-size: 12px;
      }

      .patient-results__label-row span {
        color: #0ea5a4;
        font-size: 13px;
      }

      input[type='range'] {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        appearance: none;
        cursor: pointer;
        accent-color: #0ea5a4;
      }

      .patient-results__scale {
        display: flex;
        justify-content: space-between;
        margin-top: 4px;
        color: #9ca3af;
        font-size: 11px;
      }

      .patient-results__open-filter {
        justify-self: start;
        border-radius: 999px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        color: #374151;
        padding: 6px 12px;
        font-size: 13px;
        transition: all 0.2s ease;
      }

      .patient-results__open-filter--active {
        background: #dcfce7;
        color: #16a34a;
        border-color: rgba(22, 163, 74, 0.25);
      }

      .patient-results__map {
        padding: 16px 16px 8px;
      }

      .patient-results__list {
        padding: 12px 20px 24px;
      }

      .patient-results__list-head {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 12px;
      }

      .patient-results__list-head p {
        margin: 0;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-results__empty {
        padding: 48px 0;
        display: grid;
        justify-items: center;
        text-align: center;
      }

      .patient-results__empty span {
        width: 64px;
        height: 64px;
        border-radius: 999px;
        background: #f3f4f6;
        color: #9ca3af;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-results__empty p {
        margin: 4px 0;
        color: #374151;
      }

      .patient-results__empty small {
        color: #6b7280;
        font-size: 14px;
      }

      .patient-results__grid {
        display: grid;
        gap: 12px;
      }

      .patient-results__card {
        border: 1px solid #e5e7eb;
        border-radius: 16px;
        background: #ffffff;
        padding: 16px;
        text-align: left;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        transition: all 0.2s ease;
      }

      .patient-results__card-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }

      .patient-results__card-head h4 {
        margin: 0;
        color: #111827;
        font-size: 15px;
      }

      .patient-results__card-head p {
        margin: 4px 0 0;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-results__card-head > span {
        border-radius: 999px;
        padding: 2px 8px;
        background: #fee2e2;
        color: #dc2626;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11px;
      }

      .patient-results__state--open {
        background: #dcfce7 !important;
        color: #16a34a !important;
      }

      .patient-results__address {
        margin: 8px 0;
        color: #9ca3af;
        font-size: 12px;
      }

      .patient-results__available-meds {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .patient-results__available-meds span {
        border-radius: 8px;
        background: rgba(22, 163, 74, 0.07);
        color: #16a34a;
        padding: 4px 8px;
        font-size: 12px;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }

      .patient-results__card-foot {
        margin-top: 4px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .patient-results__card-foot span:first-child {
        color: #9ca3af;
        font-size: 12px;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }

      .patient-results__card-foot span:last-child {
        color: #0ea5a4;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        gap: 2px;
      }

      @media (min-width: 640px) {
        .patient-results__grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (min-width: 768px) {
        .patient-results__head {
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
        .patient-results__back:hover {
          background: #f3f4f6;
        }

        .patient-results__card:hover {
          border-color: rgba(14, 165, 164, 0.35);
          box-shadow:
            0 4px 6px -1px rgba(0, 0, 0, 0.1),
            0 2px 4px -2px rgba(0, 0, 0, 0.1);
        }
      }

      .patient-results__card:active {
        background: #f3f4f6;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientSearchResultsPageComponent {
  readonly radiusKm = signal(5);
  readonly onlyOpen = signal(false);
  readonly showFilters = signal(false);

  readonly facade = inject(PatientAppFacade);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  readonly rangeTrack = computed(() => {
    const progress = ((this.radiusKm() - 1) / 9) * 100;
    return `linear-gradient(to right, #0EA5A4 0%, #0EA5A4 ${progress}%, #E5E7EB ${progress}%, #E5E7EB 100%)`;
  });

  readonly selectedMedicationsView = computed(() =>
    this.facade.medications.filter((medication) => this.facade.selectedMedications().includes(medication.id))
  );

  readonly filteredPharmacies = computed(() => {
    let pharmacies = this.facade.pharmacies.filter((pharmacy) => pharmacy.distanceKm <= this.radiusKm());

    if (this.onlyOpen()) {
      pharmacies = pharmacies.filter((pharmacy) => pharmacy.openNow);
    }

    const selectedMedicationIds = this.facade.selectedMedications();
    if (selectedMedicationIds.length > 0) {
      pharmacies = pharmacies.filter((pharmacy) =>
        selectedMedicationIds.some((medicationId) =>
          pharmacy.medications.some(
            (pharmacyMedication) => pharmacyMedication.medicationId === medicationId && pharmacyMedication.available
          )
        )
      );
    }

    return [...pharmacies].sort((left, right) => left.distanceKm - right.distanceKm);
  });

  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly filtersIcon = SlidersHorizontal;
  protected readonly listIcon = List;
  protected readonly mapPinIcon = MapPin;
  protected readonly clockIcon = Clock;
  protected readonly checkIcon = CheckCircle2;
  protected readonly chevronRightIcon = ChevronRight;

  toggleFilters(): void {
    this.showFilters.update((value) => !value);
  }

  toggleOnlyOpen(): void {
    this.onlyOpen.update((value) => !value);
  }

  onRadiusInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.radiusKm.set(Number.isNaN(value) ? 5 : value);
  }

  goBack(): void {
    this.location.back();
  }

  availableMedIds(pharmacy: Pharmacy): ReadonlyArray<string> {
    const selectedMedicationIds = this.facade.selectedMedications();
    if (selectedMedicationIds.length === 0) {
      return pharmacy.medications
        .filter((stock) => stock.available)
        .map((stock) => stock.medicationId);
    }

    return selectedMedicationIds.filter((medicationId) =>
      pharmacy.medications.some((stock) => stock.medicationId === medicationId && stock.available)
    );
  }

  onMapPharmacySelected(pharmacyId: string, availableMedicationIds: ReadonlyArray<string>): void {
    this.openReserve(pharmacyId, availableMedicationIds);
  }

  openReserve(pharmacyId: string, medicationIds: ReadonlyArray<string>): void {
    void this.router.navigate(['/patient/reserve', pharmacyId], {
      state: { medicationIds }
    });
  }
}
