import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';
import {
  CheckCircle2,
  ChevronLeft,
  LucideAngularModule,
  MapPin,
  Navigation,
  ShieldCheck,
  XCircle
} from 'lucide-angular';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';

type Status = 'idle' | 'loading' | 'granted' | 'denied' | 'unavailable';

@Component({
  selector: 'app-patient-default-address-page',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './patient-default-address-page.component.html',
  styleUrl: './patient-default-address-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientDefaultAddressPageComponent {
  private readonly facade = inject(PatientAppFacade);
  readonly status = signal<Status>('idle');
  readonly address = signal<string | null>(null);

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly mapPinIcon = MapPin;
  protected readonly navigationIcon = Navigation;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly xCircleIcon = XCircle;
  protected readonly shieldCheckIcon = ShieldCheck;

  constructor(private readonly router: Router) {}

  backToProfile(): void {
    void this.router.navigateByUrl('/patient/profile');
  }

  requestLocation(): void {
    if (!navigator.geolocation) {
      this.status.set('unavailable');
      return;
    }

    this.status.set('loading');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = (await response.json()) as { display_name?: string };
          this.address.set(data.display_name ?? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        } catch {
          this.address.set(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        }

        const saved = await firstValueFrom(this.facade.updateLocation(latitude, longitude));
        this.status.set(saved ? 'granted' : 'denied');
      },
      () => {
        this.status.set('denied');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }
}

