import { ChangeDetectionStrategy, Component, ViewChild, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { PatientLocationOnboardingFlowComponent } from '../../../../../components/patient-components/patient-location-onboarding-flow/patient-location-onboarding-flow.component';
import { AuthService } from '../../../../../../core/auth/services/auth.service';
import { PatientAccountService } from '../../../../../../core/patient/services/patient-account.service';

@Component({
  selector: 'app-patient-onboarding-location-page',
  standalone: true,
  imports: [PatientLocationOnboardingFlowComponent],
  templateUrl: './patient-onboarding-location-page.component.html',
  styleUrl: './patient-onboarding-location-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientOnboardingLocationPageComponent {
  private readonly router = inject(Router);
  private readonly patientAccountService = inject(PatientAccountService);
  private readonly authService = inject(AuthService);

  @ViewChild(PatientLocationOnboardingFlowComponent)
  private flowComponent?: PatientLocationOnboardingFlowComponent;

  readonly saveError = signal<string | null>(null);
  readonly isSaving = signal(false);

  private latitude: number | null = null;
  private longitude: number | null = null;

  requestLocation(): void {
    if (!navigator.geolocation) {
      this.flowComponent?.setUnavailable();
      return;
    }

    this.saveError.set(null);
    this.flowComponent?.setLoading();

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        this.latitude = latitude;
        this.longitude = longitude;

        let address = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = (await response.json()) as { display_name?: string };
          address = data.display_name ?? address;
        } catch {}

        this.flowComponent?.setGranted(address);
      },
      () => {
        this.flowComponent?.setDenied();
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  retry(): void {
    this.flowComponent?.resetToIdle();
  }

  confirmAndSave(): void {
    if (this.latitude === null || this.longitude === null) {
      this.saveError.set("Impossible d'enregistrer la position détectée.");
      return;
    }

    this.isSaving.set(true);
    this.saveError.set(null);

    this.patientAccountService.updateLocation(this.latitude, this.longitude).subscribe({
      next: () => {
        this.authService.reloadCurrentUser().subscribe(() => {
          this.isSaving.set(false);
          void this.router.navigateByUrl('/patient/dashboard');
        });
      },
      error: () => {
        this.isSaving.set(false);
        this.saveError.set("Impossible d'enregistrer votre position pour le moment.");
      }
    });
  }
}

