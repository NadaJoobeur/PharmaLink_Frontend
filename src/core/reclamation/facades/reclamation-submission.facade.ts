import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  AdminReclamationSubmissionPayload,
  ReclamationSourceRole,
  ReclamationTypeOption
} from '../../admin/models/reclamation-management.model';
import { ReclamationManagementService } from '../../admin/services/reclamation-management.service';

export type ReclamationSubmitStatus = 'idle' | 'submitting' | 'success';

export interface ReclamationSubmitInput {
  readonly claimType: string;
  readonly customClaimType: string;
  readonly claimText: string;
}

export interface ReclamationSubmitContext {
  readonly sourceRole: ReclamationSourceRole;
  readonly senderName: string;
  readonly senderEmail: string;
  readonly pharmacyName: string;
}

export interface ReclamationSubmitErrors {
  readonly type?: string;
  readonly customType?: string;
  readonly text?: string;
  readonly submit?: string;
}

interface MutableReclamationSubmitErrors {
  type?: string;
  customType?: string;
  text?: string;
  submit?: string;
}

@Injectable()
export class ReclamationSubmissionFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(ReclamationManagementService);

  private readonly statusState = signal<ReclamationSubmitStatus>('idle');
  private readonly errorsState = signal<ReclamationSubmitErrors>({});

  readonly status = this.statusState.asReadonly();
  readonly errors = this.errorsState.asReadonly();

  clearError(field: keyof ReclamationSubmitErrors): void {
    const current = this.errorsState();

    if (!current[field]) {
      return;
    }

    this.errorsState.set({
      ...current,
      [field]: undefined
    });
  }

  submit(
    input: ReclamationSubmitInput,
    context: ReclamationSubmitContext,
    typeOptions: ReadonlyArray<ReclamationTypeOption>
  ): void {
    const validationErrors = this.validateInput(input, typeOptions);

    if (validationErrors) {
      this.errorsState.set(validationErrors);
      return;
    }

    this.statusState.set('submitting');
    this.errorsState.set({});

    const payload: AdminReclamationSubmissionPayload = {
      sourceRole: context.sourceRole,
      senderName: context.senderName,
      senderEmail: context.senderEmail,
      pharmacyName: context.pharmacyName,
      claimType: input.claimType.trim(),
      customClaimType: input.claimType.trim() === 'autre' ? input.customClaimType.trim() : undefined,
      message: input.claimText.trim()
    };

    this.service
      .submitReclamation(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((createdReclamation) => {
        if (!createdReclamation) {
          this.statusState.set('idle');
          this.errorsState.set({ submit: 'La réclamation n’a pas pu être envoyée. Veuillez réessayer.' });
          return;
        }

        this.statusState.set('success');
      });
  }

  resetSubmissionState(): void {
    this.statusState.set('idle');
    this.errorsState.set({});
  }

  private validateInput(
    input: ReclamationSubmitInput,
    typeOptions: ReadonlyArray<ReclamationTypeOption>
  ): ReclamationSubmitErrors | null {
    const nextErrors: MutableReclamationSubmitErrors = {};
    const claimType = input.claimType.trim();
    const customClaimType = input.customClaimType.trim();
    const claimText = input.claimText.trim();
    const validClaimTypes = new Set(typeOptions.map((option) => option.value));

    if (!claimType) {
      nextErrors.type = 'Veuillez sélectionner un type de réclamation.';
    } else if (!validClaimTypes.has(claimType)) {
      nextErrors.type = 'Le type de réclamation sélectionné est invalide.';
    }

    if (claimType === 'autre' && customClaimType.length < 3) {
      nextErrors.customType = 'Veuillez préciser le type de réclamation (minimum 3 caractères).';
    }

    if (!claimText) {
      nextErrors.text = 'Veuillez décrire votre réclamation.';
    } else if (claimText.length < 20) {
      nextErrors.text = 'La description doit contenir au moins 20 caractères.';
    }

    return Object.keys(nextErrors).length > 0 ? nextErrors : null;
  }
}
