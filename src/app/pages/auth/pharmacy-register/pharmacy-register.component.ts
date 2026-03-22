import { Component, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { OwnerIdentityComponent } from '../../../components/pharmacy-register-steps/owner-identity/owner-identity.component';
import { PharmacyInfoComponent } from '../../../components/pharmacy-register-steps/pharmacy-info/pharmacy-info.component';
import { PharmacyLocationComponent } from '../../../components/pharmacy-register-steps/pharmacy-location/pharmacy-location.component';
import { PharmacyGpsComponent } from '../../../components/pharmacy-register-steps/pharmacy-gps/pharmacy-gps.component';
import { LegalDocumentComponent } from '../../../components/pharmacy-register-steps/legal-document/legal-document.component';
import { AuthHeaderComponent } from '../../../components/auth-header/auth-header.component';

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
  totalSteps  = 5;
  loading     = false;
  submitted   = false;

  steps = [
    { id: 1, label: 'Identité'  },
    { id: 2, label: 'Pharmacie' },
    { id: 3, label: 'Adresse'   },
    { id: 4, label: 'GPS'       },
    { id: 5, label: 'Document'  }
  ];

  private readonly formKeys = ['identity', 'pharmacy', 'location', 'gps', 'document'];

  forms: { [key: string]: FormGroup } = {};

  constructor(
    private readonly router: Router,
    private readonly ngZone: NgZone   // ← ajout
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

  handleSubmit(): void {
    // Valider TOUS les formulaires
    const allValid = this.formKeys.every(key => {
      const form = this.forms[key];
      if (!form) return false;
      if (form.invalid) {
        form.markAllAsTouched();
        return false;
      }
      return true;
    });

    if (!allValid) return;

    this.loading = true;

    // NgZone.run() force Angular à détecter le changement après setTimeout
    setTimeout(() => {
      this.ngZone.run(() => {
        this.loading   = false;
        this.submitted = true;
      });
    }, 1500);
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  private buildPayload(): object {
    return this.formKeys.reduce((acc, key) => ({
      ...acc,
      ...this.forms[key]?.value
    }), {});
  }
}

