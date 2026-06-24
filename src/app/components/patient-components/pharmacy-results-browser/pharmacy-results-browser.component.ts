import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  List,
  LucideAngularModule,
  MapPin,
  PackageSearch,
  SlidersHorizontal
} from 'lucide-angular';

import { Medication } from '../../../../core/patient/models/medication.model';
import { Pharmacy } from '../../../../core/patient/models/pharmacy.model';
import { PharmacyMapComponent } from '../../../shared/components/patient/pharmacy-map/pharmacy-map.component';

interface PatientMapLocation {
  readonly latitude: number;
  readonly longitude: number;
}

@Component({
  selector: 'app-pharmacy-results-browser',
  standalone: true,
  imports: [LucideAngularModule, PharmacyMapComponent],
  templateUrl: './pharmacy-results-browser.component.html',
  styleUrl: './pharmacy-results-browser.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyResultsBrowserComponent {
  readonly title = input('Pharmacies proches');
  readonly subtitle = input('Pharmacies proches de votre position');
  readonly showFilters = input(false);
  readonly radiusKm = input(5);
  readonly minRadiusKm = input(1);
  readonly maxRadiusKm = input(10);
  readonly rangeTrack = input('');
  readonly pharmacies = input.required<ReadonlyArray<Pharmacy>>();
  readonly medications = input<ReadonlyArray<Medication>>([]);
  readonly selectedMedicationIds = input<ReadonlyArray<string>>([]);
  readonly selectedMedicationLabels = input<ReadonlyArray<string>>([]);
  readonly selectedMapPharmacyId = input<string | null>(null);
  readonly currentLocation = input<PatientMapLocation | null>(null);
  readonly actionLabel = input('Reserver');
  readonly mapActionMode = input<'contextual' | 'always' | 'none'>('contextual');
  readonly emptyTitle = input('Aucune pharmacie trouvee');
  readonly emptySubtitle = input('Essayez d elargir le rayon de recherche');
  readonly emptyVariant = input<'default' | 'banner'>('default');
  readonly emptyActionLabel = input<string | null>(null);
  readonly emptyActionHint = input<string | null>(null);
  readonly hideEmptyState = input(false);

  readonly back = output<void>();
  readonly filtersToggle = output<void>();
  readonly radiusInput = output<Event>();
  readonly pharmacyCardClick = output<Pharmacy>();
  readonly mapPharmacySelected = output<{ pharmacyId: string; availableMedicationIds: ReadonlyArray<string> }>();
  readonly mapLegendAction = output<'open' | 'closed' | 'you'>();
  readonly emptyAction = output<void>();

  readonly hasMedicationContext = computed(
    () => this.selectedMedicationLabels().length > 0 || this.selectedMedicationCards().length > 0
  );

  readonly selectedMedicationCards = computed(() =>
    this.medications().filter((medication) => this.selectedMedicationIds().includes(medication.id))
  );

  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly filtersIcon = SlidersHorizontal;
  protected readonly listIcon = List;
  protected readonly mapPinIcon = MapPin;
  protected readonly packageSearchIcon = PackageSearch;
  protected readonly clockIcon = Clock;
  protected readonly checkIcon = CheckCircle2;
  protected readonly chevronRightIcon = ChevronRight;

  onBack(): void {
    this.back.emit();
  }

  onFiltersToggle(): void {
    this.filtersToggle.emit();
  }

  onRadiusInput(event: Event): void {
    this.radiusInput.emit(event);
  }

  onPharmacyCardClick(pharmacy: Pharmacy): void {
    this.pharmacyCardClick.emit(pharmacy);
  }

  onMapPharmacySelected(event: { pharmacyId: string; availableMedicationIds: ReadonlyArray<string> }): void {
    this.mapPharmacySelected.emit(event);
  }

  onMapLegendAction(action: 'open' | 'closed' | 'you'): void {
    this.mapLegendAction.emit(action);
  }

  onEmptyAction(): void {
    this.emptyAction.emit();
  }

  coverageSummary(pharmacy: Pharmacy): { available: number; total: number; label: string } {
    if (this.selectedMedicationLabels().length > 0) {
      const total = this.selectedMedicationLabels().length;
      const available = Math.min(this.availableMedicationNames(pharmacy).length, total);

      return {
        available,
        total,
        label: `${available}/${total} medicament${total > 1 ? 's' : ''}`
      };
    }

    const selectedMedications = this.selectedMedicationCards();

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
      label: `${available}/${selectedMedications.length} medicament${selectedMedications.length > 1 ? 's' : ''}`
    };
  }

  matchedSelectedMedications(pharmacy: Pharmacy): ReadonlyArray<Medication> {
    return this.selectedMedicationCards().filter((medication) =>
      this.equivalentIds(medication).some((medicationId) =>
        pharmacy.medications.some((stock) => stock.medicationId === medicationId && stock.available)
      )
    );
  }

  availableMedicationNames(pharmacy: Pharmacy): ReadonlyArray<string> {
    const names = new Set<string>();

    for (const stock of pharmacy.medications) {
      if (!stock.available) {
        continue;
      }

      const resolvedName = (stock.medicationName?.trim() || this.medicationName(stock.medicationId)).trim();

      if (resolvedName) {
        names.add(resolvedName);
      }
    }

    return [...names];
  }

  medicationName(medicationId: string): string {
    return this.medications().find((medication) => medication.id === medicationId)?.name ?? medicationId;
  }

  private equivalentIds(medication: Medication): ReadonlyArray<string> {
    return medication.equivalentIds?.length ? medication.equivalentIds : [medication.id];
  }
}
