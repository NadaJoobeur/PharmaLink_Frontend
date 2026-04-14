import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { LucideAngularModule, XCircle } from 'lucide-angular';

import { Pharmacy } from '../../../../../core/admin/models/pharmacy.model';
import {
  PHARMACY_REJECT_REASONS,
  PharmacyRejectReasonOption
} from '../../../../../core/admin/models/pharmacy-validation.model';

@Component({
  selector: 'app-pharmacy-reject-modal',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './pharmacy-reject-modal.component.html',
  styleUrl: './pharmacy-reject-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyRejectModalComponent {
  readonly rejectIcon = XCircle;

  readonly pharmacy = input.required<Pharmacy>();
  readonly customReason = input.required<string>();
  readonly selectedReasons = input.required<ReadonlyArray<string>>();

  readonly cancel = output<void>();
  readonly customReasonChange = output<string>();
  readonly toggleReason = output<string>();
  readonly confirm = output<string>();

  readonly presetReasons: ReadonlyArray<PharmacyRejectReasonOption> = PHARMACY_REJECT_REASONS;

  // Cette propriété indique si le rejet peut être confirmé avec au moins un motif ou un commentaire.
  readonly canConfirm = computed(() =>
    this.selectedReasons().length > 0 || this.customReason().trim().length > 0
  );

  // Cette méthode remonte le commentaire libre saisi par l'admin.
  onCustomReasonInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement | null;
    this.customReasonChange.emit(target?.value ?? '');
  }

  // Cette méthode bascule un motif prédéfini dans la sélection courante.
  onToggleReason(reason: string): void {
    this.toggleReason.emit(reason);
  }

  // Cette méthode confirme le rejet si au moins un motif est renseigné.
  onConfirm(): void {
    if (!this.canConfirm()) {
      return;
    }

    this.confirm.emit(this.pharmacy().id);
  }
}