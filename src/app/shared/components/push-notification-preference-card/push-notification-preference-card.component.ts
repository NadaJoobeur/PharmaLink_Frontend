import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  AlertCircle,
  BellOff,
  Check,
  CheckCircle2,
  LucideAngularModule,
} from 'lucide-angular';

import { PushSubscriptionService } from '../../../../core/utils/services/push-subscription.service';

// Affiche et pilote le toggle de notifications du navigateur pour le compte courant.
@Component({
  selector: 'app-push-notification-preference-card',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './push-notification-preference-card.component.html',
  styleUrl: './push-notification-preference-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PushNotificationPreferenceCardComponent {
  private readonly pushSubscriptionService = inject(PushSubscriptionService);

  protected readonly alertCircleIcon = AlertCircle;
  protected readonly bellOffIcon = BellOff;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly checkIcon = Check;

  protected readonly notificationsToggleChecked =
    this.pushSubscriptionService.isCurrentBrowserRegistered;
  protected readonly notificationsBusy = this.pushSubscriptionService.isSyncing;
  protected readonly notificationsError = this.pushSubscriptionService.error;
  protected readonly notificationsDenied = this.pushSubscriptionService.isPermissionDenied;
  protected readonly notificationsSupported = this.pushSubscriptionService.isSupported;
  protected readonly notificationsEnabledPreference =
    this.pushSubscriptionService.isPreferenceEnabled;
  protected readonly notificationsPromptDismissed =
    this.pushSubscriptionService.isPromptDismissed;
  protected readonly notificationsPromptSnoozed =
    this.pushSubscriptionService.isPromptSnoozed;

  protected readonly notificationsStateTitle = computed(() => {
    if (!this.notificationsSupported()) {
      return 'Notifications indisponibles';
    }

    if (this.notificationsToggleChecked()) {
      return 'Notifications actives';
    }

    if (this.notificationsDenied()) {
      return 'Notifications bloqu\u00E9es';
    }

    if (this.notificationsPromptDismissed()) {
      return 'Notifications d\u00E9sactiv\u00E9es';
    }

    if (this.notificationsPromptSnoozed()) {
      return 'Rappel report\u00E9';
    }

    if (this.notificationsEnabledPreference()) {
      return 'Activation en attente';
    }

    return 'Notifications inactives';
  });

  protected readonly notificationsHelpText = computed(() => {
    if (!this.notificationsSupported()) {
      return 'Ce navigateur ne prend pas en charge les notifications push pour ce compte.';
    }

    if (this.notificationsToggleChecked()) {
      return 'Les alertes importantes seront envoy\u00E9es dans ce navigateur pour votre compte.';
    }

    if (this.notificationsDenied()) {
      return 'Le navigateur a d\u00E9j\u00E0 bloqu\u00E9 les notifications pour ce site. Autorisez-les dans les param\u00E8tres du site, puis revenez ici pour terminer l\u2019activation.';
    }

    if (this.notificationsPromptDismissed()) {
      return 'Vous avez d\u00E9sactiv\u00E9 les rappels automatiques. Vous pouvez les r\u00E9activer \u00E0 tout moment avec ce bouton.';
    }

    if (this.notificationsPromptSnoozed()) {
      return 'Le rappel a \u00E9t\u00E9 report\u00E9 pour ce compte sur ce navigateur, mais vous pouvez activer les notifications ici d\u00E8s maintenant.';
    }

    if (this.notificationsEnabledPreference()) {
      return 'Le compte autorise d\u00E9j\u00E0 les notifications, mais ce navigateur doit encore terminer son activation.';
    }

    return 'Activez les notifications pour recevoir les changements importants sans garder l\u2019application ouverte.';
  });

  protected readonly notificationsToggleDisabled = computed(() =>
    this.notificationsBusy() || !this.notificationsSupported()
  );

  // Bascule l etat des notifications du navigateur courant pour l utilisateur connecte.
  async toggleNotifications(): Promise<void> {
    if (this.notificationsToggleDisabled()) {
      return;
    }

    await this.pushSubscriptionService.setCurrentBrowserNotificationsEnabled(
      !this.notificationsToggleChecked()
    );
  }
}
