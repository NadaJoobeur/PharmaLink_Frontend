import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import {
  CheckCircle2,
  ChevronLeft,
  LucideAngularModule,
  MapPin,
  Navigation,
  ShieldCheck,
  XCircle
} from 'lucide-angular';

type Status = 'idle' | 'loading' | 'granted' | 'denied' | 'unavailable';

@Component({
  selector: 'app-patient-location-onboarding-flow',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './patient-location-onboarding-flow.component.html',
  styleUrl: './patient-location-onboarding-flow.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientLocationOnboardingFlowComponent {
  readonly title = input<string>('Permission de Localisation');
  readonly showBackButton = input<boolean>(true);
  readonly showSkipButton = input<boolean>(true);
  readonly showBackToProfile = input<boolean>(true);
  readonly isSaving = input<boolean>(false);
  readonly saveError = input<string | null>(null);

  readonly back = output<void>();
  readonly request = output<void>();
  readonly confirm = output<void>();
  readonly retry = output<void>();

  readonly status = signal<Status>('idle');
  readonly address = signal<string | null>(null);

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly mapPinIcon = MapPin;
  protected readonly navigationIcon = Navigation;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly xCircleIcon = XCircle;
  protected readonly shieldCheckIcon = ShieldCheck;

  setLoading(): void {
    this.status.set('loading');
  }

  setUnavailable(): void {
    this.status.set('unavailable');
  }

  setDenied(): void {
    this.status.set('denied');
  }

  setGranted(address: string): void {
    this.address.set(address);
    this.status.set('granted');
  }

  resetToIdle(): void {
    this.status.set('idle');
  }
}
