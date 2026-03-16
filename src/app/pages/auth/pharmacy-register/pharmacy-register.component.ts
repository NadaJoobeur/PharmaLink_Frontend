import { Component} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { OwnerIdentityComponent } from '../../../components/pharmacy-register-steps/owner-identity/owner-identity.component';
import { PharmacyInfoComponent } from '../../../components/pharmacy-register-steps/pharmacy-info/pharmacy-info.component';
import { PharmacyLocationComponent } from '../../../components/pharmacy-register-steps/pharmacy-location/pharmacy-location.component';
import { PharmacyGpsComponent } from '../../../components/pharmacy-register-steps/pharmacy-gps/pharmacy-gps.component';
import { LegalDocumentComponent } from '../../../components/pharmacy-register-steps/legal-document/legal-document.component';
import {AuthHeaderComponent} from "../../../components/auth-header/auth-header.component";
@Component({
  selector: 'app-pharmacy-register',
  standalone: true,
  imports: [CommonModule,OwnerIdentityComponent,PharmacyInfoComponent,PharmacyLocationComponent,PharmacyGpsComponent,LegalDocumentComponent,AuthHeaderComponent],
  templateUrl: './pharmacy-register.component.html',
  styleUrl: './pharmacy-register.component.scss'
})
export class PharmacyRegisterComponent {

  currentStep = 1;
  totalSteps = 5;
  loading = false;
  submitted = false;

  steps = [
    { id: 1, label: 'Identité'      },
    { id: 2, label: 'Pharmacie'     },
    { id: 3, label: 'Adresse'       },
    { id: 4, label: 'GPS'           },
    { id: 5, label: 'Document'      }
  ];

  forms: { [key: string]: FormGroup } = {};

  constructor(private router: Router) {}

  onFormReady(key: string, form: FormGroup): void {
    this.forms[key] = form;
  }

  handleNext(): void {
    const keys = ['identity', 'pharmacy', 'location', 'gps', 'document'];
    const currentForm = this.forms[keys[this.currentStep - 1]];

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
    const keys = ['identity', 'pharmacy', 'location', 'gps', 'document'];
    const currentForm = this.forms[keys[this.currentStep - 1]];

    if (currentForm?.invalid) {
      currentForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    // appel API à venir
    // const payload = this.buildPayload();
    // this.registerService.submit(payload).subscribe(...)

    // simulation pour l'instant
    setTimeout(() => {
      this.loading = false;
      this.submitted = true;
    }, 1500);
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  private buildPayload(): object {
    return {
      ...this.forms['identity']?.value,
      ...this.forms['pharmacy']?.value,
      ...this.forms['location']?.value,
      ...this.forms['gps']?.value,
      ...this.forms['document']?.value,
    };
  }
}