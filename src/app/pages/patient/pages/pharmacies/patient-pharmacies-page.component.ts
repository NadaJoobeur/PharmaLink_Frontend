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
