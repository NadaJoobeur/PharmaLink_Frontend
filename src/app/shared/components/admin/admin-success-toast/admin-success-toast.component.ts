import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
} from '@angular/core';

// Affiche un toast de succès en haut de l'écran avec fermeture automatique.
@Component({
  selector: 'app-admin-success-toast',
  standalone: true,
  templateUrl: './admin-success-toast.component.html',
  styleUrl: './admin-success-toast.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminSuccessToastComponent {
  readonly visible = input<boolean>(false);
  readonly title = input<string>('Succès');
  readonly message = input.required<string>();
  readonly details = input<ReadonlyArray<string>>([]);
  readonly durationMs = input<number>(3500);

  readonly closed = output<void>();

  constructor() {
    effect((onCleanup) => {
      if (!this.visible()) {
        return;
      }

      const timeoutId = window.setTimeout(() => {
        this.closed.emit();
      }, this.durationMs());

      onCleanup(() => window.clearTimeout(timeoutId));
    });
  }
}
