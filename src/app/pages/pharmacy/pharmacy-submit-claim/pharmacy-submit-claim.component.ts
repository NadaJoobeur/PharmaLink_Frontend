import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  History,
  LucideAngularModule,
  MessageSquareWarning,
  RefreshCw,
  Send
} from 'lucide-angular';

import {
  ADMIN_RECLAMATION_STATUS_LABELS,
  AdminReclamation,
  ReclamationStatus,
  STAFF_RECLAMATION_TYPE_OPTIONS,
  ReclamationTypeOption
} from '../../../../core/admin/models/reclamation-management.model';
import { AuthStorageService } from '../../../../core/auth/services/auth-storage.service';
import { PatientReclamationSubmissionFacade } from '../../../../core/patient/facades/patient-reclamation-submission.facade';
import { PatientReclamationService } from '../../../../core/patient/services/patient-reclamation.service';
import { AdminStatusBadgeComponent } from '../../../shared/components/admin/admin-status-badge/admin-status-badge.component';
import { PageTitleService } from '../../../../services/page-title.service';

interface BadgeStyle {
  readonly bgClass: string;
  readonly textClass: string;
}

type StaffReclamationRole = 'pharmacien' | 'assistant';

interface StaffProfile {
  readonly label: string;
  readonly name: string;
  readonly email: string;
}

interface ConnectedStaffUser {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly role: string;
}

const STAFF_LABEL_BY_ROLE: Readonly<Record<StaffReclamationRole, string>> = {
  pharmacien: 'Pharmacien titulaire',
  assistant: 'Assistant en pharmacie'
};

@Component({
  selector: 'app-pharmacy-submit-claim',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, AdminStatusBadgeComponent],
  providers: [PatientReclamationSubmissionFacade],
  templateUrl: './pharmacy-submit-claim.component.html',
  styleUrl: './pharmacy-submit-claim.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacySubmitClaimComponent implements OnInit {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly authStorage = inject(AuthStorageService);
  private readonly reclamationService = inject(PatientReclamationService);
  private readonly titleService = inject(PageTitleService);
  private readonly submissionFacade = inject(PatientReclamationSubmissionFacade);
  private readonly connectedUser = this.resolveConnectedUser();

  readonly status = this.submissionFacade.status;
  readonly errors = this.submissionFacade.errors;
  readonly selectOpen = signal(false);
  readonly historyOpen = signal(false);
  readonly historyLoading = signal(false);
  readonly historyError = signal<string | null>(null);
  readonly historyItems = signal<ReadonlyArray<AdminReclamation>>([]);
  readonly expandedHistoryId = signal<string | null>(null);
  readonly detectedRole = signal<StaffReclamationRole>('pharmacien');
  readonly claimTypes: ReadonlyArray<ReclamationTypeOption> = STAFF_RECLAMATION_TYPE_OPTIONS;

  readonly form = this.formBuilder.group({
    sourceRole: this.formBuilder.control<StaffReclamationRole>('pharmacien'),
    claimType: this.formBuilder.control(''),
    customClaimType: this.formBuilder.control('', [Validators.maxLength(120)]),
    claimText: this.formBuilder.control('', [Validators.maxLength(1000)])
  });

  readonly claimTypeValue = toSignal(this.form.controls.claimType.valueChanges, {
    initialValue: this.form.controls.claimType.value
  });

  readonly claimTextValue = toSignal(this.form.controls.claimText.valueChanges, {
    initialValue: this.form.controls.claimText.value
  });

  readonly selectedLabel = computed(() =>
    this.claimTypes.find((type) => type.value === this.claimTypeValue())?.label ?? ''
  );

  readonly isCustomClaimType = computed(() => this.claimTypeValue() === 'autre');
  readonly textCount = computed(() => this.claimTextValue().length);
  readonly activeProfile = computed<StaffProfile>(() => {
    const role = this.detectedRole();
    const fullName = `${this.connectedUser.firstName} ${this.connectedUser.lastName}`.trim();

    return {
      label: STAFF_LABEL_BY_ROLE[role],
      name:
        fullName.length > 0
          ? fullName
          : role === 'assistant'
            ? 'Assistant Pharmacie Al Amal'
            : 'Responsable Pharmacie Al Amal',
      email:
        this.connectedUser.email ||
        (role === 'assistant' ? 'assistant@pharmalink-pharmacy.tn' : 'contact@pharmalink-pharmacy.tn')
    };
  });

  protected readonly alertTriangleIcon = AlertTriangle;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly chevronDownIcon = ChevronDown;
  protected readonly historyIcon = History;
  protected readonly messageSquareWarningIcon = MessageSquareWarning;
  protected readonly refreshIcon = RefreshCw;
  protected readonly sendIcon = Send;

  ngOnInit(): void {
    const connectedRole = this.resolveConnectedRole();
    this.detectedRole.set(connectedRole);
    this.form.controls.sourceRole.setValue(connectedRole);
    this.titleService.set('Réclamations');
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

  submit(): void {
    const role = this.detectedRole();
    const profile = this.activeProfile();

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
        pharmacyName: this.resolvePharmacyName()
      },
      this.claimTypes
    );
  }

  resetForm(): void {
    const role = this.detectedRole();

    this.form.reset({
      sourceRole: role,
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

  private loadHistory(): void {
    this.historyLoading.set(true);
    this.historyError.set(null);

    const role = this.detectedRole();
    const currentEmail = this.activeProfile().email.toLowerCase();

    this.reclamationService
      .getReclamations()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((reclamations) => {
        const roleClaims = reclamations.filter((item) => item.sourceRole === role);
        const claimsForCurrentUser = roleClaims.filter((item) => item.senderEmail.toLowerCase() === currentEmail);
        const claimsToDisplay = (claimsForCurrentUser.length > 0 ? claimsForCurrentUser : roleClaims).sort(
          (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
        );

        this.historyItems.set(claimsToDisplay);
        this.historyLoading.set(false);

        if (claimsToDisplay.length === 0) {
          this.expandedHistoryId.set(null);
        }
      });
  }

  private resolveConnectedRole(): StaffReclamationRole {
    const roleValue = this.connectedUser.role.toLowerCase();
    return roleValue.includes('assist') ? 'assistant' : 'pharmacien';
  }

  private resolvePharmacyName(): string | null {
    return this.authStorage.getCurrentUser()?.pharmacyName?.trim() || null;
  }

  private resolveConnectedUser(): ConnectedStaffUser {
    const fallback: ConnectedStaffUser = {
      firstName: '',
      lastName: '',
      email: '',
      role: 'pharmacien'
    };

    if (typeof localStorage === 'undefined') {
      return fallback;
    }

    const rawUser = localStorage.getItem('user');

    if (!rawUser) {
      return fallback;
    }

    try {
      const parsedUser = JSON.parse(rawUser) as {
        prenom?: string;
        nom?: string;
        email?: string;
        role?: string;
        typeUtilisateur?: string;
      };

      return {
        firstName: typeof parsedUser.prenom === 'string' ? parsedUser.prenom.trim() : '',
        lastName: typeof parsedUser.nom === 'string' ? parsedUser.nom.trim() : '',
        email: typeof parsedUser.email === 'string' ? parsedUser.email.trim().toLowerCase() : '',
        role:
          typeof parsedUser.role === 'string'
            ? parsedUser.role
            : typeof parsedUser.typeUtilisateur === 'string'
              ? parsedUser.typeUtilisateur
              : 'pharmacien'
      };
    } catch {
      return fallback;
    }
  }
}