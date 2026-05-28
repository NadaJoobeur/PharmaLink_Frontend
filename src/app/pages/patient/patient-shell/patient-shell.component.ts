import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { PatientShellFacade } from '../../../../core/patient/facades/patient-shell.facade';
import { PushSubscriptionService } from '../../../../core/utils/services/push-subscription.service';
import { PushActivationBannerComponent } from '../../../shared/components/push-activation-banner/push-activation-banner.component';
import { PatientMobileHeaderComponent } from './components/patient-mobile-header.component';
import { PatientSidebarComponent } from './components/patient-sidebar.component';

@Component({
  selector: 'app-patient-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    PatientSidebarComponent,
    PatientMobileHeaderComponent,
    PushActivationBannerComponent
  ],
  templateUrl: './patient-shell.component.html',
  styleUrl: './patient-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientShellComponent implements OnInit {
  private readonly facade = inject(PatientShellFacade);
  private readonly patientAppFacade = inject(PatientAppFacade);
  private readonly pushSubscriptionService = inject(PushSubscriptionService);

  readonly navItems = this.facade.navItems;
  readonly mobileMenuOpen = this.facade.mobileMenuOpen;
  readonly unreadCount = this.facade.unreadCount;
  readonly currentPath = this.facade.currentPath;
  readonly shouldShowPushPrompt = this.pushSubscriptionService.shouldShowActivationPrompt;
  readonly isPushSyncing = this.pushSubscriptionService.isSyncing;
  readonly pushSyncError = this.pushSubscriptionService.error;
  readonly pushPromptTitle = this.pushSubscriptionService.activationPromptTitle;
  readonly pushPromptMessage = this.pushSubscriptionService.activationPromptMessage;
  readonly pushPromptTone = this.pushSubscriptionService.activationPromptTone;

  ngOnInit(): void {
    this.patientAppFacade.initialize();
  }

  toggleMobileMenu(): void {
    this.facade.toggleMobileMenu();
  }

  closeMobileMenu(): void {
    this.facade.closeMobileMenu();
  }

  logout(): void {
    this.facade.logout();
  }

  // Lance la demande de permission navigateur sur action utilisateur.
  async activatePushNotifications(): Promise<void> {
    await this.pushSubscriptionService.requestPermissionAndSubscribe();
  }

  // Masque le bandeau sans casser le reste du flux.
  dismissPushPrompt(): void {
    this.pushSubscriptionService.dismissActivationPrompt();
  }
}
