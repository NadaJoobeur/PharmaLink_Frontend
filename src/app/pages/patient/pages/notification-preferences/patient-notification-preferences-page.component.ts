import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  Bell,
  BellOff,
  CheckCircle2,
  ChevronLeft,
  LucideAngularModule,
  ShieldCheck,
  XCircle
} from 'lucide-angular';

type Status = 'idle' | 'loading' | 'granted' | 'denied' | 'unavailable';

@Component({
  selector: 'app-patient-notification-preferences-page',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './patient-notification-preferences-page.component.html',
  styleUrl: './patient-notification-preferences-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientNotificationPreferencesPageComponent {
  readonly status = signal<Status>('idle');

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly bellIcon = Bell;
  protected readonly bellOffIcon = BellOff;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly xCircleIcon = XCircle;
  protected readonly shieldCheckIcon = ShieldCheck;

  constructor(private readonly router: Router) {}

  backToProfile(): void {
    void this.router.navigateByUrl('/patient/profile');
  }

  async requestPermission(): Promise<void> {
    if (typeof Notification === 'undefined') {
      this.status.set('unavailable');
      return;
    }

    this.status.set('loading');

    try {
      const permission = await Notification.requestPermission();
      this.status.set(permission === 'granted' ? 'granted' : 'denied');
    } catch {
      this.status.set('denied');
    }
  }
}

