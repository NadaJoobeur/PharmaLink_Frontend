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

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { Pharmacy } from '../../../../../core/patient/models/pharmacy.model';
import { PharmacyMapComponent } from '../../../../shared/components/patient/pharmacy-map/pharmacy-map.component';

@Component({
  selector: 'app-patient-search-results-page',
  standalone: true,
  imports: [LucideAngularModule, PharmacyMapComponent],
  templateUrl: './patient-search-results-page.component.html',
  styleUrl: './patient-search-results-page.component.scss',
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

  readonly medicationsView = computed(() => this.facade.medications);
  readonly selectedMedicationIdsView = computed(() => this.facade.selectedMedications());
  readonly currentLocationView = computed(() => {
    const profile = this.facade.profile();

    return profile?.latitude != null && profile.longitude != null
      ? { latitude: profile.latitude, longitude: profile.longitude }
      : null;
  });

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

  getMedicationNameById(medicationId: string): string {
    return this.facade.getMedicationNameById(medicationId);
  }

  openReserve(pharmacyId: string, medicationIds: ReadonlyArray<string>): void {
    void this.router.navigate(['/patient/reserve', pharmacyId], {
      state: { medicationIds }
    });
  }
}
