import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-delete-confirm-modal',
  standalone: true,
  templateUrl: './delete-confirm-modal.component.html',
  styleUrl: './delete-confirm-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteConfirmModalComponent {
  readonly visible       = input.required<boolean>();
  readonly assistantName = input<string>('');
  readonly confirmed     = output<void>();
  readonly cancelled     = output<void>();
}
