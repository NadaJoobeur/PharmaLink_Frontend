import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

import { OwnerIdentityComponent } from '../../../components/pharmacy-register-steps/owner-identity/owner-identity.component';
import { PharmacyInfoComponent } from '../../../components/pharmacy-register-steps/pharmacy-info/pharmacy-info.component';
import { PharmacyLocationComponent } from '../../../components/pharmacy-register-steps/pharmacy-location/pharmacy-location.component';
import { PharmacyGpsComponent } from '../../../components/pharmacy-register-steps/pharmacy-gps/pharmacy-gps.component';
import { LegalDocumentComponent } from '../../../components/pharmacy-register-steps/legal-document/legal-document.component';
import { AuthHeaderComponent } from '../../../components/auth-header/auth-header.component';

import { PharmacyRegisterService } from '../../../../core/pharmacy/register/services/pharmacy-register.service';
import { PharmacyRegisterForm } from '../../../../core/pharmacy/register/models/pharmacy-register-form.model';

@Component({
  selector: 'app-pharmacy-register',
  standalone: true,
  imports: [
    CommonModule,
    OwnerIdentityComponent,
    PharmacyInfoComponent,
    PharmacyLocationComponent,
    PharmacyGpsComponent,
    LegalDocumentComponent,
    AuthHeaderComponent
  ],
  templateUrl: './pharmacy-register.component.html',
  styleUrl: './pharmacy-register.component.scss'
})
export class PharmacyRegisterComponent {
  currentStep = 1;
  totalSteps = 5;
  loading = false;
  submitted = false;
  submitError = '';

  steps = [
    { id: 1, label: 'Identite' },
    { id: 2, label: 'Pharmacie' },
    { id: 3, label: 'Adresse' },
    { id: 4, label: 'GPS' },
    { id: 5, label: 'Document' }
  ];

  private readonly formKeys = ['identity', 'pharmacy', 'location', 'gps', 'document'];

  forms: { [key: string]: FormGroup } = {};

  constructor(
    private readonly router: Router,
    private readonly pharmacyRegisterService: PharmacyRegisterService
  ) {}

  onFormReady(key: string, form: FormGroup): void {
    this.forms[key] = form;
  }

  handleNext(): void {
    const currentForm = this.forms[this.formKeys[this.currentStep - 1]];

    if (currentForm?.invalid) {
      currentForm.markAllAsTouched();
      return;
    }

    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
    }
  }

  handlePrevious(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    } else {
      this.router.navigate(['/auth/account-type-selection']);
    }
  }

  resetCurrentStepForm(): void {
    const stepKey = this.formKeys[this.currentStep - 1];
    const currentForm = this.forms[stepKey];

    if (!currentForm) {
      return;
    }

    currentForm.reset(this.getStepDefaults(stepKey));
    currentForm.markAsPristine();
    currentForm.markAsUntouched();
    this.submitError = '';
  }

  handleSubmit(): void {
    const allValid = this.formKeys.every((key) => {
      const form = this.forms[key];

      if (!form) {
        return false;
      }

      if (form.invalid) {
        form.markAllAsTouched();
        return false;
      }

      return true;
    });

    if (!allValid) {
      return;
    }

    this.loading = true;
    this.submitError = '';

    const payload = this.buildRegisterForm();

    this.pharmacyRegisterService.register(payload).subscribe({
      next: () => {
        this.loading = false;
        this.submitted = true;
      },
      error: (error) => {
        this.loading = false;
        this.submitError =
          error?.error?.message ||
          "Une erreur est survenue lors de l'envoi de votre demande.";
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  private getStepDefaults(stepKey: string): Record<string, unknown> {
    switch (stepKey) {
      case 'identity':
        return {
          lastName: '',
          firstName: '',
          email: '',
          phone: ''
        };
      case 'pharmacy':
        return {
          pharmacyName: '',
          pharmacyPhone: '',
          openingTime: '08:00',
          closingTime: '22:00'
        };
      case 'location':
        return {
          numeroBatiment: '',
          rue: '',
          ville: '',
          codePostal: '',
          pays: ''
        };
      case 'gps':
        return {
          latitude: null,
          longitude: null
        };
      case 'document':
        return {
          cnopt: null,
          autorisation: null
        };
      default:
        return {};
    }
  }

  private buildRegisterForm(): PharmacyRegisterForm {
    const identity = this.forms['identity'].value;
    const pharmacy = this.forms['pharmacy'].value;
    const location = this.forms['location'].value;
    const gps = this.forms['gps'].value;
    const document = this.forms['document'].value;

    return {
      lastName: identity.lastName,
      firstName: identity.firstName,
      email: identity.email,
      phone: identity.phone,

      pharmacyName: pharmacy.pharmacyName,
      pharmacyPhone: pharmacy.pharmacyPhone,
      openingTime: pharmacy.openingTime,
      closingTime: pharmacy.closingTime,

      numeroBatiment: location.numeroBatiment,
      rue: location.rue,
      ville: location.ville,
      codePostal: location.codePostal,
      pays: location.pays,

      latitude: gps.latitude,
      longitude: gps.longitude,

      cnopt: document.cnopt,
      autorisation: document.autorisation
    };
  }
}