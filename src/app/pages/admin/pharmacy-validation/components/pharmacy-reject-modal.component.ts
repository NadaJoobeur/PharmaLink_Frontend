import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, XCircle } from 'lucide-angular';

import { Pharmacy } from '../../../../core/admin/models/pharmacy.model';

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
  readonly reason = input.required<string>();

  readonly cancel = output<void>();
  readonly reasonChange = output<string>();
  readonly confirm = output<string>();

  onReasonInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement | null;
    this.reasonChange.emit(target?.value ?? '');
  }

  onConfirm(): void {
    this.confirm.emit(this.pharmacy().id);
  }
}
