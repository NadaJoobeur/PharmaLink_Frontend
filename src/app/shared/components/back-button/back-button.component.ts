import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, ArrowLeft } from 'lucide-angular';

@Component({
  selector: 'app-admin-back-button',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './back-button.component.html',
  styleUrl: './back-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminBackButtonComponent {
  readonly icon = ArrowLeft;
  readonly ariaLabel = input<string>('Retour');
  readonly back = output<void>();
}
