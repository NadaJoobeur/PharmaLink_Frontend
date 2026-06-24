import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, Send, X } from 'lucide-angular';

import {
  AdminReclamation,
  AdminReclamationResponsePayload,
  ReclamationStatus
} from '../../../../../core/admin/models/reclamation-management.model';

@Component({
  selector: 'app-reclamation-response-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  templateUrl: './reclamation-response-modal.component.html',
  styleUrl: './reclamation-response-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReclamationResponseModalComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);

  readonly closeIcon = X;
  readonly sendIcon = Send;

  readonly visible = input<boolean>(false);
  readonly reclamation = input<AdminReclamation | null>(null);

  readonly cancel = output<void>();
  readonly sendResponse = output<AdminReclamationResponsePayload>();

  readonly form = this.formBuilder.group({
    response: this.formBuilder.control('', [Validators.required, Validators.minLength(12)]),
    nextStatus: this.formBuilder.control<Exclude<ReclamationStatus, 'nouvelle'>>('en_cours', [Validators.required])
  });

  readonly isResolved = computed(() => this.reclamation()?.status === 'traitee');

  readonly submitLabel = computed(() => {
    if (this.isResolved()) {
      return 'Mettre à jour la réponse';
    }

    return this.form.controls.nextStatus.value === 'traitee' ? 'Envoyer et clôturer' : 'Envoyer la réponse';
  });

  constructor() {
    effect(() => {
      const visible = this.visible();
      const reclamation = this.reclamation();

      if (!visible || !reclamation) {
        return;
      }

      this.form.reset({
        response: reclamation.response ?? '',
        nextStatus: reclamation.status === 'traitee' ? 'traitee' : 'en_cours'
      });
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.sendResponse.emit({
      response: this.form.controls.response.getRawValue().trim(),
      nextStatus: this.isResolved() ? 'traitee' : this.form.controls.nextStatus.getRawValue()
    });
  }

  close(): void {
    this.cancel.emit();
  }

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }
}
