import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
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

type Status = 'idle' | 'submitting' | 'success';

interface ClaimTypeOption {
  readonly value: string;
  readonly label: string;
}

@Component({
  selector: 'app-patient-submit-claim-page',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  templateUrl: './patient-submit-claim-page.component.html',
  styleUrl: './patient-submit-claim-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientSubmitClaimPageComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly status = signal<Status>('idle');
  readonly selectOpen = signal(false);
  readonly errors = signal<{ type?: string; text?: string }>({});

  readonly claimTypes: ReadonlyArray<ClaimTypeOption> = [
    { value: 'pharmacie', label: 'Probl\u00e8me avec une pharmacie' },
    { value: 'medicament', label: 'M\u00e9dicament incorrect ou manquant' },
    { value: 'reservation', label: 'Probl\u00e8me de r\u00e9servation' },
    { value: 'livraison', label: 'Retard ou probl\u00e8me de livraison' },
    { value: 'facturation', label: 'Erreur de facturation' },
    { value: 'appli', label: "Bug ou dysfonctionnement de l'application" },
    { value: 'confidentialite', label: 'Probl\u00e8me de confidentialit\u00e9 / donn\u00e9es' },
    { value: 'autre', label: 'Autre' }
  ];

  readonly form = this.formBuilder.group({
    claimType: this.formBuilder.control(''),
    claimText: this.formBuilder.control('', [Validators.maxLength(1000)])
  });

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

  private submitTimeoutId: number | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.submitTimeoutId !== null) {
        window.clearTimeout(this.submitTimeoutId);
      }
    });
  }

  backToHelpCenter(): void {
    void this.router.navigateByUrl('/patient/help');
  }

  selectType(value: string): void {
    this.form.controls.claimType.setValue(value);
    this.selectOpen.set(false);
    this.errors.update((current) => ({ ...current, type: undefined }));
  }

  submit(): void {
    if (!this.validate()) {
      return;
    }

    this.status.set('submitting');
    this.submitTimeoutId = window.setTimeout(() => {
      this.status.set('success');
    }, 1400);
  }

  clearTextError(): void {
    if (!this.errors().text) {
      return;
    }

    this.errors.update((current) => ({ ...current, text: undefined }));
  }

  private validate(): boolean {
    const nextErrors: { type?: string; text?: string } = {};
    const claimType = this.form.controls.claimType.value;
    const claimText = this.form.controls.claimText.value.trim();

    if (!claimType) {
      nextErrors.type = 'Veuillez s\u00e9lectionner un type de r\u00e9clamation.';
    }

    if (!claimText) {
      nextErrors.text = 'Veuillez d\u00e9crire votre r\u00e9clamation.';
    } else if (claimText.length < 20) {
      nextErrors.text = 'La description doit contenir au moins 20 caract\u00e8res.';
    }

    this.errors.set(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }
}

