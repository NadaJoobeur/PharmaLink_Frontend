import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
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
export class PatientSubmitClaimPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly patientFacade = inject(PatientAppFacade);
  private readonly reclamationService = inject(PatientReclamationService);
  private readonly submissionFacade = inject(PatientReclamationSubmissionFacade);
  private readonly senderEmail = this.resolveSenderEmail();
  readonly highlightedHistoryId = signal<string | null>(null);
  readonly status = this.submissionFacade.status;
  readonly selectOpen = signal(false);
  readonly pharmacySelectOpen = signal(false);
  readonly errors = this.submissionFacade.errors;
  readonly historyOpen = signal(false);
  readonly historyLoading = signal(false);
  readonly historyError = signal<string | null>(null);
  readonly historyItems = signal<ReadonlyArray<AdminReclamation>>([]);
  readonly expandedHistoryId = signal<string | null>(null);
  readonly historySuccessMessage = signal<string | null>(null);
  readonly deletingHistoryId = signal<string | null>(null);
  readonly pendingDeleteHistoryItem = signal<AdminReclamation | null>(null);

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

  ngOnInit(): void {
    const queryParams = this.route.snapshot.queryParamMap;
    const highlightId = queryParams.get('highlight');
    const shouldOpenHistory = queryParams.get('history') === 'open' || !!highlightId;

    if (highlightId) {
      this.highlightedHistoryId.set(highlightId);
    }

    if (shouldOpenHistory) {
      this.historyOpen.set(true);
      this.loadHistory();
    }
  }

  // Retourne à l'accueil patient.
  backToHomePage(): void {
    this.submissionFacade.resetSubmissionState();
    void this.router.navigateByUrl('/patient/home');
  }

  // Ouvre ou ferme la fenêtre historique.
  toggleHistoryPanel(): void {
    const nextOpen = !this.historyOpen();
    this.historyOpen.set(nextOpen);
    this.expandedHistoryId.set(null);

    if (!nextOpen) {
      this.pendingDeleteHistoryItem.set(null);
      return;
    }

    this.loadHistory();
  }

  // Recharge l'historique.
  refreshHistory(): void {
    this.loadHistory();
  }

  // Ouvre ou ferme une réponse historique.
  toggleHistoryItem(item: AdminReclamation): void {
    this.highlightedHistoryId.set(item.id);
    if (!this.canExpandHistoryItem(item)) {
      return;
    }

    this.expandedHistoryId.update((current) => (current === item.id ? null : item.id));
  }

  // Indique si l'item peut s'ouvrir.
  canExpandHistoryItem(item: AdminReclamation): boolean {
    return !!item.response;
  }

  // Retourne le libellé du statut.
  statusLabel(status: ReclamationStatus): string {
    return ADMIN_RECLAMATION_STATUS_LABELS[status];
  }

  // Retourne le style du badge statut.
  historyStatusStyle(status: ReclamationStatus): BadgeStyle {
    if (status === 'traitee') {
      return { bgClass: 'status-success-bg', textClass: 'status-success-text' };
    }

    if (status === 'en_cours') {
      return { bgClass: 'status-warning-bg', textClass: 'status-warning-text' };
    }

    return { bgClass: 'status-blue-bg', textClass: 'status-blue-text' };
  }

  // Formate la référence affichée.
  formatHistoryReference(id: string): string {
    const suffix = id.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase();
    return `REF-${suffix || id.toUpperCase()}`;
  }

  // Formate la date affichée.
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

  // Sélectionne le type de réclamation.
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

  // Ouvre ou ferme la liste des pharmacies.
  togglePharmacySelect(): void {
    this.pharmacySelectOpen.update((value) => !value);
    this.submissionFacade.clearError('submit');
  }

  // Sélectionne une pharmacie.
  selectPharmacy(pharmacyName: string): void {
    this.form.controls.pharmacyName.setValue(pharmacyName);
    this.pharmacySelectOpen.set(false);
    this.submissionFacade.clearError('submit');
  }

  // Demande la suppression d'une réclamation.
  requestDeleteHistoryItem(item: AdminReclamation, event: MouseEvent): void {
    event.stopPropagation();
    this.historyError.set(null);
    this.historySuccessMessage.set(null);
    this.pendingDeleteHistoryItem.set(item);
  }

  // Annule la suppression demandée.
  cancelDeleteHistoryItem(): void {
    this.pendingDeleteHistoryItem.set(null);
  }

  // Confirme la suppression demandée.
  confirmDeleteHistoryItem(): void {
    const item = this.pendingDeleteHistoryItem();

    if (!item) {
      return;
    }

    this.deletingHistoryId.set(item.id);

    this.reclamationService
      .deleteReclamation(item.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((success) => {
        this.deletingHistoryId.set(null);

        if (!success) {
          this.historyError.set('Impossible de supprimer cette reclamation.');
          return;
        }

        this.historyItems.update((items) => items.filter((entry) => entry.id !== item.id));

        if (this.expandedHistoryId() === item.id) {
          this.expandedHistoryId.set(null);
        }

        this.pendingDeleteHistoryItem.set(null);
        this.historySuccessMessage.set(
          `La reclamation ${this.formatHistoryReference(item.id)} a ete supprimee avec succes.`
        );
      });
  }

  // Soumet une nouvelle réclamation.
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

  // Efface l'erreur de type.
  clearTypeError(): void {
    this.submissionFacade.clearError('type');
    this.submissionFacade.clearError('submit');
  }

  // Efface l'erreur de type personnalisé.
  clearCustomTypeError(): void {
    this.submissionFacade.clearError('customType');
    this.submissionFacade.clearError('submit');
  }

  // Efface l'erreur de texte.
  clearTextError(): void {
    this.submissionFacade.clearError('text');
    this.submissionFacade.clearError('submit');
  }

  // Résout le nom de pharmacie envoyé.
  private resolvePharmacyName(selectedPharmacyName: string): string | null {
    const selected = selectedPharmacyName.trim();
    return selected.length > 0 ? selected : null;
  }

  // Charge l'historique du patient.
  private loadHistory(): void {
    this.historySuccessMessage.set(null);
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
      return;
    }

    this.applyHighlightIfPresent(claimsToDisplay);
      });
  }
private applyHighlightIfPresent(items: ReadonlyArray<AdminReclamation>): void {
  const highlightId = this.highlightedHistoryId();

  if (!highlightId) {
    return;
  }

  const target = items.find((item) => item.id === highlightId);

  if (!target) {
    return;
  }

  this.expandedHistoryId.set(target.id);

  queueMicrotask(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const element = document.getElementById(`patient-claim-history-item-${target.id}`);
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

  // Résout l'email du patient connecté.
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
