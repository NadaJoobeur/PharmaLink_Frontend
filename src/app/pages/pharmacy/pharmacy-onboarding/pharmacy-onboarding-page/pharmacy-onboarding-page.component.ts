import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup } from '@angular/forms';

import { AuthHeaderComponent } from '../../../../components/auth-header/auth-header.component';
import { PharmacyLegalDocumentFieldsComponent } from '../../../../components/pharmacy-legal-document-fields/pharmacy-legal-document-fields.component';
import { PharmacyGpsComponent } from '../../../../components/pharmacy-register-steps/pharmacy-gps/pharmacy-gps.component';
import { PharmacyInfoComponent } from '../../../../components/pharmacy-register-steps/pharmacy-info/pharmacy-info.component';
import { PharmacyLocationComponent } from '../../../../components/pharmacy-register-steps/pharmacy-location/pharmacy-location.component';
import {
  PharmacyProfile,
  PharmacyProfileCommand,
} from '../../../../../core/pharmacy/profile/models/pharmacy-profile.model';
import { PharmacyOnboardingFacade } from './pharmacy-onboarding.facade';

type OnboardingStepKey = 'pharmacy' | 'location' | 'gps' | 'document';

@Component({
  selector: 'app-pharmacy-onboarding-page',
  standalone: true,
  imports: [
    CommonModule,
    AuthHeaderComponent,
    PharmacyInfoComponent,
    PharmacyLocationComponent,
    PharmacyGpsComponent,
    PharmacyLegalDocumentFieldsComponent,
  ],
  templateUrl: './pharmacy-onboarding-page.component.html',
  styleUrl: './pharmacy-onboarding-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [PharmacyOnboardingFacade],
})
export class PharmacyOnboardingPageComponent {
  readonly facade = inject(PharmacyOnboardingFacade);

  readonly currentStep = signal(1);
  readonly totalSteps = 4;

  readonly steps = [
    { id: 1, label: 'Pharmacie' },
    { id: 2, label: 'Adresse' },
    { id: 3, label: 'GPS' },
    { id: 4, label: 'Documents' },
  ] as const;

  readonly forms: Partial<Record<OnboardingStepKey, FormGroup>> = {};

  constructor() {
    this.facade.load();

    effect(() => {
      const settings = this.facade.settings();

      if (settings) {
        this.patchKnownForms(settings);
      }
    });
  }

  protected onFormReady(key: OnboardingStepKey, form: FormGroup): void {
    this.forms[key] = form;

    const settings = this.facade.settings();

    if (settings) {
      this.patchForm(key, form, settings);
    }
  }

  protected goNext(): void {
    if (!this.validateCurrentStep()) {
      return;
    }

    this.currentStep.update((value) => Math.min(value + 1, this.totalSteps));
  }

  protected goPrevious(): void {
    this.currentStep.update((value) => Math.max(value - 1, 1));
  }

  protected submit(): void {
    if (!this.validateAllSteps()) {
      this.currentStep.set(this.resolveFirstInvalidStep());
      return;
    }

    const pharmacy = this.forms['pharmacy']?.getRawValue();
    const location = this.forms['location']?.getRawValue();
    const gps = this.forms['gps']?.getRawValue();
    const documents = this.forms['document']?.getRawValue();

    if (!pharmacy || !location || !gps || !documents) {
      return;
    }

    const payload: PharmacyProfileCommand = {
      name: pharmacy.pharmacyName.trim(),
      phone: pharmacy.pharmacyPhone.trim(),
      buildingNumber: location.numeroBatiment.trim(),
      street: location.rue.trim(),
      city: location.ville.trim(),
      postalCode: location.codePostal.trim(),
      pays: location.pays.trim(),
      latitude: gps.latitude,
      longitude: gps.longitude,
      openingHours: `${pharmacy.openingTime} - ${pharmacy.closingTime}`,
    };

    this.facade.submit(payload, {
      cnopt: documents.cnopt ?? null,
      autorisation: documents.autorisation ?? null,
    });
  }

  private validateCurrentStep(): boolean {
    switch (this.currentStep()) {
      case 1:
        return this.validateStandardForm('pharmacy');
      case 2:
        return this.validateStandardForm('location');
      case 3:
        return this.validateStandardForm('gps');
      case 4:
        return this.validateDocuments();
      default:
        return false;
    }
  }

  private validateAllSteps(): boolean {
    return (
      this.validateStandardForm('pharmacy') &&
      this.validateStandardForm('location') &&
      this.validateStandardForm('gps') &&
      this.validateDocuments()
    );
  }

  private validateStandardForm(key: 'pharmacy' | 'location' | 'gps'): boolean {
    const form = this.forms[key];

    if (!form) {
      return false;
    }

    if (form.invalid) {
      form.markAllAsTouched();
      return false;
    }

    return true;
  }

  private validateDocuments(): boolean {
    const form = this.forms['document'];
    const settings = this.facade.settings();

    if (!form || !settings) {
      return false;
    }

    const raw = form.getRawValue();
    const hasCnopt = !!raw.cnopt || settings.cnoptUploaded;
    const hasAutorisation =
      !!raw.autorisation || settings.autorisationUploaded;

    if (!hasCnopt) {
      form.get('cnopt')?.markAsTouched();
    }

    if (!hasAutorisation) {
      form.get('autorisation')?.markAsTouched();
    }

    return hasCnopt && hasAutorisation;
  }

  private resolveFirstInvalidStep(): number {
    if (!this.validateStandardForm('pharmacy')) {
      return 1;
    }

    if (!this.validateStandardForm('location')) {
      return 2;
    }

    if (!this.validateStandardForm('gps')) {
      return 3;
    }

    return 4;
  }

  private patchKnownForms(settings: PharmacyProfile): void {
    const pharmacyForm = this.forms['pharmacy'];
    const locationForm = this.forms['location'];
    const gpsForm = this.forms['gps'];

    if (pharmacyForm) {
      this.patchForm('pharmacy', pharmacyForm, settings);
    }

    if (locationForm) {
      this.patchForm('location', locationForm, settings);
    }

    if (gpsForm) {
      this.patchForm('gps', gpsForm, settings);
    }
  }

  private patchForm(
    key: OnboardingStepKey,
    form: FormGroup,
    settings: PharmacyProfile
  ): void {
    switch (key) {
      case 'pharmacy': {
        const [openingTime, closingTime] = this.parseOpeningHours(
          settings.openingHours
        );

        form.patchValue(
          {
            pharmacyName: settings.name,
            pharmacyPhone: settings.phone,
            openingTime,
            closingTime,
          },
          { emitEvent: false }
        );
        break;
      }
      case 'location':
        form.patchValue(
          {
            numeroBatiment: settings.buildingNumber,
            rue: settings.street,
            ville: settings.city,
            codePostal: settings.postalCode,
            pays: settings.pays,
          },
          { emitEvent: false }
        );
        break;
      case 'gps':
        form.patchValue(
          {
            latitude: settings.latitude,
            longitude: settings.longitude,
          },
          { emitEvent: false }
        );
        break;
      default:
        break;
    }

    form.markAsPristine();
    form.markAsUntouched();
  }

  private parseOpeningHours(value: string): [string, string] {
    const parts = value.split(/\s*-\s*/);

    if (parts.length !== 2) {
      return ['08:00', '22:00'];
    }

    return [parts[0] || '08:00', parts[1] || '22:00'];
  }
}
