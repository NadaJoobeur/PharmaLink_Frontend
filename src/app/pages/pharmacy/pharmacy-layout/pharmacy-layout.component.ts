import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../../components/pharmacy-components/pharmacy-layout/sidebar/sidebar.component';
import { TopbarComponent } from '../../../components/pharmacy-components/pharmacy-layout/topbar/topbar.component';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';
import { PharmacyNotificationService } from '../../../../core/pharmacy/notifications/services/pharmacy-notification.service';
import { PushSubscriptionService } from '../../../../core/utils/services/push-subscription.service';
import { PushActivationBannerComponent } from '../../../shared/components/push-activation-banner/push-activation-banner.component';

@Component({
  selector: 'app-pharmacy-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, PushActivationBannerComponent],
  templateUrl: './pharmacy-layout.component.html',
  styleUrl: './pharmacy-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyLayoutComponent implements OnInit {
  private readonly pageTitleService = inject(PageTitleService);
  private readonly pharmacyNotificationService = inject(PharmacyNotificationService);
  private readonly pushSubscriptionService = inject(PushSubscriptionService);

  readonly sidebarOpen = signal<boolean>(false);
  readonly sidebarCompact = signal<boolean>(false);
  readonly title = this.pageTitleService.title;
  readonly subtitle = this.pageTitleService.subtitle;
  readonly shouldShowPushPrompt = this.pushSubscriptionService.shouldShowActivationPrompt;
  readonly isPushSyncing = this.pushSubscriptionService.isSyncing;
  readonly pushSyncError = this.pushSubscriptionService.error;

  ngOnInit(): void {
    this.pharmacyNotificationService.initialize();
  }

  toggleSidebar(): void {
    if (this.isDesktop()) {
      this.sidebarCompact.update((value) => !value);
      return;
    }

    this.sidebarOpen.update((open) => !open);
  }

  closeSidebar(): void {
    if (!this.isDesktop()) {
      this.sidebarOpen.set(false);
    }
  }

  // Lance la demande de permission navigateur sur action utilisateur.
  async activatePushNotifications(): Promise<void> {
    await this.pushSubscriptionService.requestPermissionAndSubscribe();
  }

  // Masque le bandeau sans casser le reste du flux.
  dismissPushPrompt(): void {
    this.pushSubscriptionService.dismissActivationPrompt();
  }

  private isDesktop(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(min-width: 992px)').matches;
  }
}

