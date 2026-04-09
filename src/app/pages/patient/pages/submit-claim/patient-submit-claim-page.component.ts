import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  LucideAngularModule,
  MessageSquareWarning,
  Send
} from 'lucide-angular';

import {
  PATIENT_RECLAMATION_TYPE_OPTIONS,
  ReclamationTypeOption
} from '../../../../core/admin/models/reclamation-management.model';
import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { ReclamationSubmissionFacade } from '../../../../core/reclamation/facades/reclamation-submission.facade';

@Component({
  selector: 'app-patient-submit-claim-page',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  providers: [ReclamationSubmissionFacade],
  templateUrl: './patient-submit-claim-page.component.html',
  styleUrl: './patient-submit-claim-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientSubmitClaimPageComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly patientFacade = inject(PatientAppFacade);
  private readonly submissionFacade = inject(ReclamationSubmissionFacade);

  readonly status = this.submissionFacade.status;
  readonly selectOpen = signal(false);
  readonly errors = this.submissionFacade.errors;

  readonly claimTypes: ReadonlyArray<ReclamationTypeOption> = PATIENT_RECLAMATION_TYPE_OPTIONS;

  readonly form = this.formBuilder.group({
    claimType: this.formBuilder.control(''),
    customClaimType: this.formBuilder.control('', [Validators.maxLength(120)]),
    claimText: this.formBuilder.control('', [Validators.maxLength(1000)])
  });

  readonly isCustomClaimType = computed(() => this.form.controls.claimType.value === 'autre');

  readonly selectedLabel = computed(() =>
    this.claimTypes.find((type) => type.value === this.form.controls.claimType.value)?.label ?? ''
  );

  readonly textCount = computed(() => this.form.controls.claimText.value.length);

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly chevronDownIcon = ChevronDown;
  protected readonly alertTriangleIcon = AlertTriangle;
  protected readonly messageSquareWarningIcon = MessageSquareWarning;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly sendIcon = Send;

  backToHelpCenter(): void {
    this.submissionFacade.resetSubmissionState();
    void this.router.navigateByUrl('/patient/help');
  }

  selectType(value: string): void {
    this.form.controls.claimType.setValue(value);

    if (value !== 'autre') {
      this.form.controls.customClaimType.setValue('');
    }

    this.selectOpen.set(false);
    this.submissionFacade.clearError('type');
    this.submissionFacade.clearError('customType');
    this.submissionFacade.clearError('submit');
  }

  submit(): void {
    this.submissionFacade.submit(
      {
        claimType: this.form.controls.claimType.value,
        customClaimType: this.form.controls.customClaimType.value,
        claimText: this.form.controls.claimText.value
      },
      {
        sourceRole: 'patient',
        senderName: this.patientFacade.userName,
        senderEmail: 'sarah.benali@email.com',
        pharmacyName: this.resolvePharmacyName()
      },
      this.claimTypes
    );
  }

  clearTypeError(): void {
    this.submissionFacade.clearError('type');
    this.submissionFacade.clearError('submit');
  }

  clearCustomTypeError(): void {
    this.submissionFacade.clearError('customType');
    this.submissionFacade.clearError('submit');
  }

  clearTextError(): void {
    this.submissionFacade.clearError('text');
    this.submissionFacade.clearError('submit');
  }

  private resolvePharmacyName(): string {
    const latestReservation = this.patientFacade.reservations()[0];

    if (!latestReservation) {
      return 'Pharmacie non precisee';
    }

    return this.patientFacade.getPharmacyNameById(latestReservation.pharmacyId) || 'Pharmacie non precisee';
  }
}

