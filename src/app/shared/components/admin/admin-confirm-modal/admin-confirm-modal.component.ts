import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AlertTriangle, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-admin-confirm-modal',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './admin-confirm-modal.component.html',
  styleUrl: './admin-confirm-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminConfirmModalComponent {
  readonly warningIcon = AlertTriangle;

  readonly visible = input<boolean>(false);
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly icon = input<'none' | 'warning'>('none');
  readonly cancelLabel = input<string>('Annuler');
  readonly confirmLabel = input<string>('Confirmer');

  readonly cancel = output<void>();
  readonly confirm = output<void>();
}
