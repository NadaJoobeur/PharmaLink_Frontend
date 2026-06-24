import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { Location } from '@angular/common';

import { DemandeMessageModalComponent } from '../../../../components/patient-components/demande-message-modal/demande-message-modal.component';
import { PharmacyResultsBrowserComponent } from '../../../../components/patient-components/pharmacy-results-browser/pharmacy-results-browser.component';
import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { Pharmacy } from '../../../../../core/patient/models/pharmacy.model';

@Component({
  selector: 'app-patient-signalement-results-page',
  standalone: true,
  imports: [PharmacyResultsBrowserComponent, DemandeMessageModalComponent],
  templateUrl: './patient-signalement-results-page.component.html',
  styleUrl: './patient-signalement-results-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientSignalementResultsPageComponent {
  readonly radiusKm = signal(5);
  readonly showFilters = signal(false);
  readonly pharmacyStatusFilter = signal<'all' | 'open' | 'closed'>('all');
  readonly selectedMapPharmacyId = signal<string | null>(null);
  readonly selectedPharmacy = signal<Pharmacy | null>(null);
  readonly showMessageModal = signal(false);

  readonly facade = inject(PatientAppFacade);
  private readonly location = inject(Location);

  private radiusInitialized = false;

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
  }

  readonly minRadiusKm = computed(() => this.facade.systemRules().minRayonKm);
  readonly maxRadiusKm = computed(() => this.facade.systemRules().maxRayonKm);
  readonly context = computed(() => this.facade.signalementContext());
  readonly isScanFlow = computed(() => this.context()?.source === 'scan');
  readonly canExpandRadius = computed(() => this.radiusKm() < this.maxRadiusKm());

  readonly title = computed(() => 'Pharmacies proches');
  readonly subtitle = computed(() =>
    this.context() ? 'Choisissez une pharmacie pour votre demande' : 'Choisissez une pharmacie proche'
  );
  readonly emptyTitle = computed(() => {
    if (!this.isScanFlow()) {
      return 'Aucune pharmacie trouvee';
    }

    return this.canExpandRadius()
      ? 'Medicament non trouve dans ce rayon'
      : 'Aucune pharmacie n a ete trouvee';
  });
  readonly emptySubtitle = computed(() => {
    if (!this.isScanFlow()) {
      return 'Essayez d elargir le rayon de recherche';
    }

    return this.canExpandRadius()
      ? 'Elargissez d abord le rayon de recherche pour verifier la disponibilite dans d autres pharmacies proches.'
      : 'Vous avez atteint le rayon maximal de recherche autour de votre position.';
  });
  readonly emptyActionHint = computed(() => {
    if (!this.isScanFlow() || !this.canExpandRadius()) {
      return null;
    }

    return 'Si aucune pharmacie n apparait ensuite, vous pourrez toujours revenir et relancer votre demande.';
  });
  readonly emptyActionLabel = computed(() => {
    if (!this.isScanFlow() || !this.canExpandRadius()) {
      return null;
    }

    return 'Elargir le rayon';
  });

  readonly rangeTrack = computed(() => {
    const min = this.minRadiusKm();
    const max = this.maxRadiusKm();
    const span = Math.max(max - min, 1);
    const progress = ((this.radiusKm() - min) / span) * 100;
    const clampedProgress = Math.max(0, Math.min(100, progress));

    return `linear-gradient(to right, #0EA5A4 0%, #0EA5A4 ${clampedProgress}%, #E5E7EB ${clampedProgress}%, #E5E7EB 100%)`;
  });

  readonly currentLocationView = computed(() => {
    const profile = this.facade.profile();

    return profile?.latitude != null && profile.longitude != null
      ? { latitude: profile.latitude, longitude: profile.longitude }
      : null;
  });

  readonly filteredPharmacies = computed(() => {
    const maxDistance = this.radiusKm();
    const statusFilter = this.pharmacyStatusFilter();

    return this.facade.pharmacies
      .filter((pharmacy) => pharmacy.distanceKm <= maxDistance)
      .filter((pharmacy) => {
        if (statusFilter === 'open') {
          return pharmacy.openNow;
        }

        if (statusFilter === 'closed') {
          return !pharmacy.openNow;
        }

        return true;
      })
      .slice()
      .sort((left, right) => {
        if (left.openNow !== right.openNow) {
          return left.openNow ? -1 : 1;
        }

        return left.distanceKm - right.distanceKm;
      });
  });

  goBack(): void {
    this.location.back();
  }

  toggleFilters(): void {
    this.showFilters.update((value) => !value);
  }

  onRadiusInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.radiusKm.set(
      Number.isNaN(value)
        ? this.facade.getDefaultSearchRadius()
        : this.facade.clampSearchRadius(value)
    );
  }

  elargirRayon(): void {
    this.radiusKm.set(this.maxRadiusKm());
  }

  onMapLegendAction(action: 'open' | 'closed' | 'you'): void {
    if (action === 'open') {
      this.pharmacyStatusFilter.set('open');
      return;
    }

    if (action === 'closed') {
      this.pharmacyStatusFilter.set('closed');
      return;
    }

    this.pharmacyStatusFilter.set('all');
  }

  onPharmacyCardClick(pharmacy: Pharmacy): void {
    this.selectedMapPharmacyId.set(pharmacy.id);
    this.ouvrirMessageModal(pharmacy);
  }

  onMapPharmacySelected(event: { pharmacyId: string; availableMedicationIds: ReadonlyArray<string> }): void {
    this.selectedMapPharmacyId.set(event.pharmacyId);

    const pharmacy =
      this.filteredPharmacies().find((item) => item.id === event.pharmacyId) ??
      this.facade.getPharmacyById(event.pharmacyId);

    if (pharmacy) {
      this.ouvrirMessageModal(pharmacy);
    }
  }

  fermerMessageModal(): void {
    this.showMessageModal.set(false);
    this.selectedPharmacy.set(null);
  }

  private ouvrirMessageModal(pharmacy: Pharmacy): void {
    this.selectedPharmacy.set(pharmacy);
    this.showMessageModal.set(true);
  }
}
