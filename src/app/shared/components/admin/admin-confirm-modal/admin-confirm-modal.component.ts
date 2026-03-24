import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-admin-confirm-modal',
  standalone: true,
  templateUrl: './admin-confirm-modal.component.html',
  styleUrl: './admin-confirm-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminConfirmModalComponent {
  readonly visible = input<boolean>(false);
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly cancelLabel = input<string>('Annuler');
  readonly confirmLabel = input<string>('Confirmer');

  readonly cancel = output<void>();
  readonly confirm = output<void>();
}
