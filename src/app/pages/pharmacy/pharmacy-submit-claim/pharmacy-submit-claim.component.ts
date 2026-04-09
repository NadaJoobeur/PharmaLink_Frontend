import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  LucideAngularModule,
  MessageSquareWarning,
  Send
} from 'lucide-angular';

import {
  STAFF_RECLAMATION_TYPE_OPTIONS,
  ReclamationTypeOption
} from '../../../core/admin/models/reclamation-management.model';
import { ReclamationSubmissionFacade } from '../../../core/reclamation/facades/reclamation-submission.facade';
import { PageTitleService } from '../../../services/page-title.service';

type StaffReclamationRole = 'pharmacien' | 'assistant';

interface StaffProfile {
  readonly label: string;
  readonly name: string;
  readonly email: string;
}

const STAFF_PROFILE_BY_ROLE: Readonly<Record<StaffReclamationRole, StaffProfile>> = {
  pharmacien: {
    label: 'Pharmacien titulaire',
    name: 'Responsable Pharmacie Al Amal',
    email: 'contact@pharmalink-pharmacy.tn'
  },
  assistant: {
    label: 'Assistant pharmacie',
    name: 'Assistant Pharmacie Al Amal',
    email: 'assistant@pharmalink-pharmacy.tn'
  }
};

const DEFAULT_PHARMACY_NAME = 'Pharmacie Al Amal';

@Component({
  selector: 'app-pharmacy-submit-claim',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  providers: [ReclamationSubmissionFacade],
  templateUrl: './pharmacy-submit-claim.component.html',
  styleUrl: './pharmacy-submit-claim.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacySubmitClaimComponent implements OnInit {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly titleService = inject(PageTitleService);
  private readonly submissionFacade = inject(ReclamationSubmissionFacade);

  readonly status = this.submissionFacade.status;
  readonly errors = this.submissionFacade.errors;
  readonly selectOpen = signal(false);
  readonly claimTypes: ReadonlyArray<ReclamationTypeOption> = STAFF_RECLAMATION_TYPE_OPTIONS;

  readonly form = this.formBuilder.group({
    sourceRole: this.formBuilder.control<StaffReclamationRole>('pharmacien'),
    claimType: this.formBuilder.control(''),
    customClaimType: this.formBuilder.control('', [Validators.maxLength(120)]),
    claimText: this.formBuilder.control('', [Validators.maxLength(1000)])
  });

  readonly selectedLabel = computed(() =>
    this.claimTypes.find((type) => type.value === this.form.controls.claimType.value)?.label ?? ''
  );

  readonly isCustomClaimType = computed(() => this.form.controls.claimType.value === 'autre');
  readonly textCount = computed(() => this.form.controls.claimText.value.length);
  readonly activeProfile = computed(() => STAFF_PROFILE_BY_ROLE[this.form.controls.sourceRole.value]);

  protected readonly alertTriangleIcon = AlertTriangle;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly chevronDownIcon = ChevronDown;
  protected readonly messageSquareWarningIcon = MessageSquareWarning;
  protected readonly sendIcon = Send;

  ngOnInit(): void {
    this.titleService.set('Reclamations');
  }

  selectRole(role: StaffReclamationRole): void {
    this.form.controls.sourceRole.setValue(role);
    this.submissionFacade.clearError('submit');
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
    const role = this.form.controls.sourceRole.value;
    const profile = STAFF_PROFILE_BY_ROLE[role];

    this.submissionFacade.submit(
      {
        claimType: this.form.controls.claimType.value,
        customClaimType: this.form.controls.customClaimType.value,
        claimText: this.form.controls.claimText.value
      },
      {
        sourceRole: role,
        senderName: profile.name,
        senderEmail: profile.email,
        pharmacyName: DEFAULT_PHARMACY_NAME
      },
      this.claimTypes
    );
  }

  resetForm(): void {
    this.form.reset({
      sourceRole: 'pharmacien',
      claimType: '',
      customClaimType: '',
      claimText: ''
    });
    this.selectOpen.set(false);
    this.submissionFacade.resetSubmissionState();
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
}
