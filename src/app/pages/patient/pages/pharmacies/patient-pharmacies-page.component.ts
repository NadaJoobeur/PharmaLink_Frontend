import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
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

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { PharmacyMapComponent } from '../../../../shared/components/patient/pharmacy-map/pharmacy-map.component';

@Component({
  selector: 'app-patient-pharmacies-page',
  standalone: true,
  imports: [LucideAngularModule, PharmacyMapComponent],
  templateUrl: './patient-pharmacies-page.component.html',
  styleUrl: './patient-pharmacies-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientPharmaciesPageComponent {
  readonly facade = inject(PatientAppFacade);
  private readonly router = inject(Router);

  readonly viewMode = signal<'list' | 'map'>('list');
  readonly selectedRadiusKm = signal(5);
  readonly selectedPharmacyId = signal<string | null>(null);

  private radiusInitialized = false;

  readonly minRadiusKm = computed(() => this.facade.systemRules().minRayonKm);
  readonly maxRadiusKm = computed(() => this.facade.systemRules().maxRayonKm);

  readonly rangeTrack = computed(() => {
    const min = this.minRadiusKm();
    const max = this.maxRadiusKm();
    const span = Math.max(max - min, 1);
    const progress = ((this.selectedRadiusKm() - min) / span) * 100;
    const clampedProgress = Math.max(0, Math.min(100, progress));

    return `linear-gradient(to right, #0EA5A4 0%, #0EA5A4 ${clampedProgress}%, #E5E7EB ${clampedProgress}%, #E5E7EB 100%)`;
  });

  readonly filteredPharmacies = computed(() =>
    this.facade.pharmacies.filter((pharmacy) => pharmacy.distanceKm <= this.selectedRadiusKm())
  );

  readonly currentLocation = computed(() => {
    const profile = this.facade.profile();

    return profile?.latitude != null && profile.longitude != null
      ? { latitude: profile.latitude, longitude: profile.longitude }
      : null;
  });

  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly listIcon = List;
  protected readonly mapIcon = Map;
  protected readonly mapPinIcon = MapPin;
  protected readonly clockIcon = Clock;
  protected readonly phoneIcon = Phone;
  protected readonly navigationIcon = Navigation;

  constructor() {
    effect(() => {
      this.facade.systemRules();

      const currentRadius = this.selectedRadiusKm();
      const nextRadius = this.radiusInitialized
        ? this.facade.clampSearchRadius(currentRadius)
        : this.facade.getDefaultSearchRadius();

      if (currentRadius !== nextRadius) {
        this.selectedRadiusKm.set(nextRadius);
      }

      this.radiusInitialized = true;
    });
  }

  onRadiusInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.selectedRadiusKm.set(
      Number.isNaN(value)
        ? this.facade.getDefaultSearchRadius()
        : this.facade.clampSearchRadius(value)
    );
  }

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
