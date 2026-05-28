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
      return 'Notifications bloquees';
    }

    if (this.notificationsPromptDismissed()) {
      return 'Notifications desactivees';
    }

    if (this.notificationsPromptSnoozed()) {
      return 'Rappel reporte';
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
      return 'Les alertes importantes seront envoyees dans ce navigateur pour votre compte.';
    }

    if (this.notificationsDenied()) {
      return 'Le navigateur a deja bloque les notifications pour ce site. Autorisez-les dans les parametres du site, puis revenez ici pour terminer l activation.';
    }

    if (this.notificationsPromptDismissed()) {
      return 'Vous avez desactive les rappels automatiques. Vous pouvez les reactiver a tout moment avec ce toggle.';
    }

    if (this.notificationsPromptSnoozed()) {
      return 'Le rappel a ete reporte pour ce compte sur ce navigateur, mais vous pouvez activer les notifications ici des maintenant.';
    }

    if (this.notificationsEnabledPreference()) {
      return 'Le compte autorise deja les notifications, mais ce navigateur doit encore terminer son activation.';
    }

    return 'Activez les notifications pour recevoir les changements importants sans garder l application ouverte.';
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
