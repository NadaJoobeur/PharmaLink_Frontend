import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  PackageSearch
} from 'lucide-angular';

import { PharmacyResultsBrowserComponent } from '../../../../components/patient-components/pharmacy-results-browser/pharmacy-results-browser.component';
import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { Medication } from '../../../../../core/patient/models/medication.model';
import { Pharmacy } from '../../../../../core/patient/models/pharmacy.model';

@Component({
  selector: 'app-patient-search-results-page',
  standalone: true,
  imports: [LucideAngularModule, PharmacyResultsBrowserComponent],
  templateUrl: './patient-search-results-page.component.html',
  styleUrl: './patient-search-results-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
// Cette page affiche les pharmacies proches avec ou sans contexte medicament.
export class PatientSearchResultsPageComponent {
  readonly radiusKm = signal(5);
  readonly onlyOpen = signal(false);
  readonly showFilters = signal(false);
  readonly pharmacyStatusFilter = signal<'all' | 'open' | 'closed'>('all');
  readonly selectedMapPharmacyId = signal<string | null>(null);

  readonly facade = inject(PatientAppFacade);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  private radiusInitialized = false;

  readonly minRadiusKm = computed(() => this.facade.systemRules().minRayonKm);
  readonly maxRadiusKm = computed(() => this.facade.systemRules().maxRayonKm);

  constructor() {
    effect(() => {
      this.facade.systemRules();

      const currentRadius = this.radiusKm();
      const nextRadius = this.radiusInitialized
        ? this.facade.clampSearchRadius(currentRadius)
        : this.facade.getDefaultSearchRadius();

      if (currentRadius !== nextRadius) {
        this.radiusKm.set(nextRadius);
      }

      this.radiusInitialized = true;
    });

    effect(() => {
      const radiusKm = this.radiusKm();
      const onlyOpen = this.onlyOpen();
      this.facade.selectedMedications();
      this.facade.selectedScanMedicationLabels();

      const isInitialized = this.facade.isInitialized();
      const isInitializing = this.facade.isInitializing();

      if (isInitializing || !isInitialized) {
        return;
      }

      if (this.hasScanMedicationContext()) {
        this.facade.loadScanSearchResultPharmacies(radiusKm, onlyOpen);
        return;
      }

      this.facade.loadSearchResultPharmacies(radiusKm, onlyOpen);
    });
  }

  readonly rangeTrack = computed(() => {
    const min = this.minRadiusKm();
    const max = this.maxRadiusKm();
    const span = Math.max(max - min, 1);
    const progress = ((this.radiusKm() - min) / span) * 100;
    const clampedProgress = Math.max(0, Math.min(100, progress));

    return `linear-gradient(to right, #0EA5A4 0%, #0EA5A4 ${clampedProgress}%, #E5E7EB ${clampedProgress}%, #E5E7EB 100%)`;
  });

  readonly selectedMedicationsView = computed(() =>
    this.facade.medications.filter((medication) => this.facade.selectedMedications().includes(medication.id))
  );

  readonly selectedScanMedicationLabelsView = computed(() => this.facade.selectedScanMedicationLabels());
  readonly medicationsView = computed(() => this.facade.medications);
  readonly selectedMedicationIdsView = computed(() => this.facade.selectedMedications());
  readonly hasScanMedicationContext = computed(() => this.selectedScanMedicationLabelsView().length > 0);
  readonly hasMedicationContext = computed(
    () => this.hasScanMedicationContext() || this.selectedMedicationsView().length > 0
  );
  readonly displayMedicationContext = computed(() =>
    this.hasScanMedicationContext()
      ? this.selectedScanMedicationLabelsView()
      : this.selectedMedicationsView().map((medication) => medication.name)
  );

  readonly currentLocationView = computed(() => {
    const profile = this.facade.profile();

    return profile?.latitude != null && profile.longitude != null
      ? { latitude: profile.latitude, longitude: profile.longitude }
      : null;
  });

  readonly filteredPharmacies = computed(() => {
    const statusFilter = this.pharmacyStatusFilter();
    const hasMedicationContext = this.hasMedicationContext();

    const ranked = this.facade.searchResultPharmacies
      .filter((pharmacy) => {
        if (statusFilter === 'open') {
          return pharmacy.openNow;
        }

        if (statusFilter === 'closed') {
          return !pharmacy.openNow;
        }

        return true;
      })
      .map((pharmacy) => ({
        pharmacy,
        availableCount: hasMedicationContext
          ? this.hasScanMedicationContext()
            ? Math.min(this.availableMedicationNames(pharmacy).length, this.displayMedicationContext().length)
            : this.matchedSelectedMedications(pharmacy).length
          : 0
      }));

    ranked.sort((left, right) => {
      if (left.pharmacy.openNow !== right.pharmacy.openNow) {
        return left.pharmacy.openNow ? -1 : 1;
      }

      if (hasMedicationContext && left.availableCount !== right.availableCount) {
        return right.availableCount - left.availableCount;
      }

      return left.pharmacy.distanceKm - right.pharmacy.distanceKm;
    });

    return ranked.map((item) => item.pharmacy);
  });

  protected readonly packageSearchIcon = PackageSearch;
  readonly resultsActionLabel = computed(() =>
    this.hasMedicationContext() ? 'Reserver' : 'Voir sur la carte'
  );

  // Vrai si le contexte médicament existe mais aucune pharmacie ne couvre la demande.
  readonly noCoverageAcrossAllPharmacies = computed(() => {
    if (!this.hasMedicationContext()) return false;
    if (this.filteredPharmacies().length === 0) return true;
    return this.filteredPharmacies().every(
      (pharmacy) => this.coverageSummary(pharmacy).available === 0
    );
  });
  readonly showScanSignalementBlock = computed(
    () => this.hasScanMedicationContext() && this.noCoverageAcrossAllPharmacies()
  );

  readonly signalementContext = computed(() => {
    if (this.hasScanMedicationContext()) {
      const labels = this.selectedScanMedicationLabelsView();
      return labels.length > 0
        ? { nomMedicamentLibre: labels[0], nom: labels[0], medicamentId: undefined, source: 'scan' as const }
        : null;
    }
    const meds = this.selectedMedicationsView();
    return meds.length > 0
      ? { medicamentId: Number(meds[0].id), nom: meds[0].name, nomMedicamentLibre: undefined, source: 'search-results' as const }
      : null;
  });

  ouvrirDemandeApprovisionnement(): void {
    const context = this.signalementContext();
    if (!context) {
      return;
    }

    this.facade.setSignalementContext(context);
    void this.router.navigateByUrl('/patient/signalement-results');
  }

  toggleFilters(): void {
    this.showFilters.update((value) => !value);
  }

  toggleOnlyOpen(): void {
    this.onlyOpen.update((value) => !value);
  }

  onRadiusInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.radiusKm.set(
      Number.isNaN(value)
        ? this.facade.getDefaultSearchRadius()
        : this.facade.clampSearchRadius(value)
    );
  }

  goBack(): void {
    this.location.back();
  }

  // Cette methode applique un filtre ouvert ou ferme sur la map et la liste.
  setPharmacyStatusFilter(filter: 'all' | 'open' | 'closed'): void {
    this.pharmacyStatusFilter.set(filter);
  }

  // Cette methode traite les actions de la legende de la carte.
  onMapLegendAction(action: 'open' | 'closed' | 'you'): void {
    if (action === 'open') {
      this.setPharmacyStatusFilter('open');
      return;
    }

    if (action === 'closed') {
      this.setPharmacyStatusFilter('closed');
      return;
    }

    this.setPharmacyStatusFilter('all');
  }

  // Cette methode retourne le resume x/y selon le contexte courant.
  coverageSummary(pharmacy: Pharmacy): { available: number; total: number; label: string } {
    if (this.hasScanMedicationContext()) {
      const total = this.displayMedicationContext().length;
      const available = Math.min(this.availableMedicationNames(pharmacy).length, total);

      return {
        available,
        total,
        label: `${available}/${total} médicament${total > 1 ? 's' : ''}`
      };
    }

    const selectedMedications = this.selectedMedicationsView();

    if (selectedMedications.length === 0) {
      return {
        available: 0,
        total: 0,
        label: ''
      };
    }

    const available = this.matchedSelectedMedications(pharmacy).length;

    return {
      available,
      total: selectedMedications.length,
      label: `${available}/${selectedMedications.length} médicament${selectedMedications.length > 1 ? 's' : ''}`
    };
  }

  // Cette methode retourne les cartes medicaments couvertes pour la recherche manuelle.
  matchedSelectedMedications(pharmacy: Pharmacy): ReadonlyArray<Medication> {
    return this.selectedMedicationsView().filter((medication) =>
      this.equivalentIds(medication).some((medicationId) =>
        pharmacy.medications.some((stock) => stock.medicationId === medicationId && stock.available)
      )
    );
  }

  // Cette methode retourne les noms disponibles pour le flux scan.
  availableMedicationNames(pharmacy: Pharmacy): ReadonlyArray<string> {
    const names = new Set<string>();

    for (const stock of pharmacy.medications) {
      if (!stock.available) {
        continue;
      }

      const fallbackName = this.facade.getMedicationNameById(stock.medicationId);
      const resolvedName = (stock.medicationName?.trim() || fallbackName || stock.medicationId).trim();

      if (resolvedName) {
        names.add(resolvedName);
      }
    }

    return [...names];
  }

  // Cette methode retourne les IDs disponibles pour la reservation.
  availableMedIds(pharmacy: Pharmacy): ReadonlyArray<string> {
    if (this.hasScanMedicationContext()) {
      return [...new Set(
        pharmacy.medications
          .filter((stock) => stock.available)
          .map((stock) => stock.medicationId)
      )];
    }

    const availableIds = new Set<string>();

    for (const medication of this.selectedMedicationsView()) {
      for (const medicationId of this.equivalentIds(medication)) {
        const isAvailable = pharmacy.medications.some(
          (stock) => stock.medicationId === medicationId && stock.available
        );

        if (isAvailable) {
          availableIds.add(medicationId);
        }
      }
    }

    return [...availableIds];
  }

  // Cette methode synchronise le clic d une carte avec la carte map.
  onPharmacyCardClick(pharmacy: Pharmacy): void {
    this.selectedMapPharmacyId.set(pharmacy.id);

    if (!this.hasMedicationContext()) {
      return;
    }

    const medicationIds = this.availableMedIds(pharmacy);

    if (medicationIds.length === 0) {
      return;
    }

    this.openReserve(pharmacy.id, medicationIds);
  }

  // Cette methode ouvre la réservation depuis la map seulement si un medicament est reservable.
  onMapPharmacySelected(pharmacyId: string, availableMedicationIds: ReadonlyArray<string>): void {
    this.selectedMapPharmacyId.set(pharmacyId);

    if (!this.hasMedicationContext() || availableMedicationIds.length === 0) {
      return;
    }

    this.openReserve(pharmacyId, availableMedicationIds);
  }

  openReserve(pharmacyId: string, medicationIds: ReadonlyArray<string>): void {
    void this.router.navigate(['/patient/reserve', pharmacyId], {
      state: { medicationIds }
    });
  }

  // Cette methode retourne les IDs equivalents portes par une carte medicament.
  private equivalentIds(medication: Medication): ReadonlyArray<string> {
    return medication.equivalentIds?.length ? medication.equivalentIds : [medication.id];
  }
}
