import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  History,
  LucideAngularModule,
  MessageSquareWarning,
  RefreshCw,
  Send
} from 'lucide-angular';

import {
  ADMIN_RECLAMATION_STATUS_LABELS,
  AdminReclamation,
  PATIENT_RECLAMATION_TYPE_OPTIONS,
  ReclamationStatus,
  ReclamationTypeOption
} from '../../../../../core/admin/models/reclamation-management.model';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';
import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { PatientReclamationSubmissionFacade } from '../../../../../core/patient/facades/patient-reclamation-submission.facade';
import { PatientReclamationService } from '../../../../../core/patient/services/patient-reclamation.service';

interface BadgeStyle {
  readonly bgClass: string;
  readonly textClass: string;
}

@Component({
  selector: 'app-patient-submit-claim-page',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, AdminStatusBadgeComponent],
  providers: [PatientReclamationSubmissionFacade],
  templateUrl: './patient-submit-claim-page.component.html',
  styleUrl: './patient-submit-claim-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientSubmitClaimPageComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly patientFacade = inject(PatientAppFacade);
  private readonly reclamationService = inject(PatientReclamationService);
  private readonly submissionFacade = inject(PatientReclamationSubmissionFacade);
  private readonly senderEmail = this.resolveSenderEmail();

  readonly status = this.submissionFacade.status;
  readonly selectOpen = signal(false);
  readonly pharmacySelectOpen = signal(false);
  readonly errors = this.submissionFacade.errors;
  readonly historyOpen = signal(false);
  readonly historyLoading = signal(false);
  readonly historyError = signal<string | null>(null);
  readonly historyItems = signal<ReadonlyArray<AdminReclamation>>([]);
  readonly expandedHistoryId = signal<string | null>(null);

  readonly claimTypes: ReadonlyArray<ReclamationTypeOption> = PATIENT_RECLAMATION_TYPE_OPTIONS;

  readonly form = this.formBuilder.group({
    claimType: this.formBuilder.control(''),
    customClaimType: this.formBuilder.control('', [Validators.maxLength(120)]),
    pharmacyName: this.formBuilder.control(''),
    claimText: this.formBuilder.control('', [Validators.maxLength(1000)])
  });

  readonly claimTypeValue = toSignal(this.form.controls.claimType.valueChanges, {
    initialValue: this.form.controls.claimType.value
  });

  readonly claimTextValue = toSignal(this.form.controls.claimText.valueChanges, {
    initialValue: this.form.controls.claimText.value
  });

  readonly pharmacyNameValue = toSignal(this.form.controls.pharmacyName.valueChanges, {
    initialValue: this.form.controls.pharmacyName.value
  });

  readonly isCustomClaimType = computed(() => this.claimTypeValue() === 'autre');

  readonly pharmacyOptions = computed(() => {
    const names = this.patientFacade.pharmacies
      .map((pharmacy) => pharmacy.name.trim())
      .filter((name) => name.length > 0);

    return [...new Set(names)].sort((left, right) => left.localeCompare(right, 'fr', { sensitivity: 'base' }));
  });

  readonly selectedLabel = computed(() =>
    this.claimTypes.find((type) => type.value === this.claimTypeValue())?.label ?? ''
  );

  readonly selectedPharmacyLabel = computed(() => this.pharmacyNameValue().trim());

  readonly textCount = computed(() => this.claimTextValue().length);

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly chevronDownIcon = ChevronDown;
  protected readonly alertTriangleIcon = AlertTriangle;
  protected readonly messageSquareWarningIcon = MessageSquareWarning;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly historyIcon = History;
  protected readonly refreshIcon = RefreshCw;
  protected readonly sendIcon = Send;

  backToHelpCenter(): void {
    this.submissionFacade.resetSubmissionState();
    void this.router.navigateByUrl('/patient/profile');
  }

  toggleHistoryPanel(): void {
    const nextOpen = !this.historyOpen();
    this.historyOpen.set(nextOpen);
    this.expandedHistoryId.set(null);

    if (!nextOpen) {
      return;
    }

    this.loadHistory();
  }

  refreshHistory(): void {
    this.loadHistory();
  }

  toggleHistoryItem(item: AdminReclamation): void {
    if (!this.canExpandHistoryItem(item)) {
      return;
    }

    this.expandedHistoryId.update((current) => (current === item.id ? null : item.id));
  }

  canExpandHistoryItem(item: AdminReclamation): boolean {
    return !!item.response;
  }

  statusLabel(status: ReclamationStatus): string {
    return ADMIN_RECLAMATION_STATUS_LABELS[status];
  }

  historyStatusStyle(status: ReclamationStatus): BadgeStyle {
    if (status === 'traitee') {
      return { bgClass: 'status-success-bg', textClass: 'status-success-text' };
    }

    if (status === 'en_cours') {
      return { bgClass: 'status-warning-bg', textClass: 'status-warning-text' };
    }

    return { bgClass: 'status-blue-bg', textClass: 'status-blue-text' };
  }

  formatHistoryReference(id: string): string {
    const suffix = id.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase();
    return `REF-${suffix || id.toUpperCase()}`;
  }

  formatHistoryDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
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

  togglePharmacySelect(): void {
    this.pharmacySelectOpen.update((value) => !value);
    this.submissionFacade.clearError('submit');
  }

  selectPharmacy(pharmacyName: string): void {
    this.form.controls.pharmacyName.setValue(pharmacyName);
    this.pharmacySelectOpen.set(false);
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
        senderEmail: this.senderEmail,
        pharmacyName: this.resolvePharmacyName(this.form.controls.pharmacyName.value)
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

  private resolvePharmacyName(selectedPharmacyName: string): string | null {
    const selected = selectedPharmacyName.trim();

    return selected.length > 0 ? selected : null;
  }

  private loadHistory(): void {
    this.historyLoading.set(true);
    this.historyError.set(null);

    this.reclamationService
      .getReclamations()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((reclamations) => {
        const patientClaims = reclamations.filter((item) => item.sourceRole === 'patient');
        const claimsForCurrentUser = patientClaims.filter(
          (item) => item.senderEmail.toLowerCase() === this.senderEmail.toLowerCase()
        );
        const claimsToDisplay = (claimsForCurrentUser.length > 0 ? claimsForCurrentUser : patientClaims).sort(
          (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
        );

        this.historyItems.set(claimsToDisplay);
        this.historyLoading.set(false);

        if (claimsToDisplay.length === 0) {
          this.expandedHistoryId.set(null);
        }
      });
  }

  private resolveSenderEmail(): string {
    const fallbackEmail = this.patientFacade.userEmail || 'patient@pharmalink.local';

    if (typeof localStorage === 'undefined') {
      return fallbackEmail;
    }

    const rawUser = localStorage.getItem('user');

    if (!rawUser) {
      return fallbackEmail;
    }

    try {
      const parsedUser = JSON.parse(rawUser) as { email?: string };

      if (typeof parsedUser.email !== 'string' || parsedUser.email.trim().length === 0) {
        return fallbackEmail;
      }

      return parsedUser.email.trim().toLowerCase();
    } catch {
      return fallbackEmail;
    }
  }
}
