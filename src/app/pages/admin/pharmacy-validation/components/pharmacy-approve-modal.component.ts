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

  readonly cancel = output<void>();
  readonly confirm = output<string>();

  onConfirm(): void {
    this.confirm.emit(this.pharmacy().id);
  }
}