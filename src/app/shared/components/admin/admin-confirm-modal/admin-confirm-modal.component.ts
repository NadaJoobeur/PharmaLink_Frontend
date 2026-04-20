import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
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
  readonly confirmTone = input<'primary' | 'danger'>('primary');
  readonly cancelLabel = input<string>('Annuler');
  readonly confirmLabel = input<string>('Confirmer');

  readonly cancel = output<void>();
  readonly confirm = output<void>();

  readonly iconWrapClass = computed(() =>
    this.confirmTone() === 'danger'
      ? 'admin-confirm-modal__icon-wrap admin-confirm-modal__icon-wrap--danger'
      : 'admin-confirm-modal__icon-wrap'
  );

  readonly confirmButtonClass = computed(() =>
    this.confirmTone() === 'danger'
      ? 'admin-confirm-modal__button admin-confirm-modal__button--danger'
      : 'admin-confirm-modal__button admin-confirm-modal__button--primary'
  );
}
