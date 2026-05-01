import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CheckCircle2, LucideAngularModule } from 'lucide-angular';

import { Pharmacy } from '../../../../../core/admin/models/pharmacy.model';

@Component({
  selector: 'app-pharmacy-approve-modal',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './pharmacy-approve-modal.component.html',
  styleUrl: './pharmacy-approve-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyApproveModalComponent {
  readonly approveIcon = CheckCircle2;

  readonly pharmacy = input.required<Pharmacy>();
  readonly errorMessage = input<string | null>(null);
  readonly submitting = input<boolean>(false);

  readonly cancel = output<void>();
  readonly confirm = output<string>();

  onConfirm(): void {
    if (this.submitting()) {
      return;
    }

    this.confirm.emit(this.pharmacy().id);
  }
}
