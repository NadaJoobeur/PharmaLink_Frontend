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
  template: `
    <div class="patient-notification-permissions">
      <header class="patient-notification-permissions__header">
        <div class="patient-notification-permissions__header-row">
          <button type="button" class="patient-notification-permissions__back" (click)="backToProfile()" aria-label="Retour au profil">
            <lucide-icon [img]="chevronLeftIcon" [size]="20" />
          </button>
          <h2>Permission de Notifications</h2>
        </div>
      </header>

      <div class="patient-notification-permissions__body">
        @if (status() === 'idle') {
          <div class="patient-notification-permissions__icon-stack patient-notification-permissions__icon-stack--gradient">
            <div class="patient-notification-permissions__icon-inner patient-notification-permissions__icon-inner--gradient">
              <lucide-icon [img]="bellIcon" [size]="38" />
            </div>
          </div>

          <h3>Activer les notifications</h3>
          <p class="patient-notification-permissions__lead patient-notification-permissions__lead--idle">
            PharmaLink a besoin d'envoyer des notifications pour vous alerter en temps r&eacute;el d&egrave;s qu'un m&eacute;dicament
            recherch&eacute; est disponible pr&egrave;s de vous.
          </p>

          <div class="patient-notification-permissions__note patient-notification-permissions__note--teal patient-notification-permissions__note--idle">
            <lucide-icon class="patient-notification-permissions__note-icon" [img]="shieldCheckIcon" [size]="18" />
            <p>Vous pouvez d&eacute;sactiver les notifications &agrave; tout moment depuis les param&egrave;tres de votre navigateur.</p>
          </div>

          <button
            type="button"
            class="patient-notification-permissions__primary patient-notification-permissions__primary--spaced"
            (click)="requestPermission()"
          >
            <lucide-icon [img]="bellIcon" [size]="16" />
            Autoriser les notifications
          </button>
          <button type="button" class="patient-notification-permissions__secondary" (click)="backToProfile()">
            Plus tard
          </button>
        } @else if (status() === 'loading') {
          <div class="patient-notification-permissions__loading">
            <div class="patient-notification-permissions__loading-circle">
              <span class="patient-notification-permissions__spinner"></span>
            </div>
            <p class="patient-notification-permissions__loading-title">En attente de votre r&eacute;ponse&hellip;</p>
            <p class="patient-notification-permissions__loading-text">
              Veuillez accepter la demande d'autorisation qui s'affiche dans votre navigateur.
            </p>
          </div>
        } @else if (status() === 'granted') {
          <div class="patient-notification-permissions__icon-stack patient-notification-permissions__icon-stack--teal">
            <lucide-icon [img]="checkCircleIcon" [size]="52" />
          </div>

          <h3>Notifications activ&eacute;es</h3>
          <p class="patient-notification-permissions__lead patient-notification-permissions__lead--granted">
            Vous recevrez d&eacute;sormais des alertes en temps r&eacute;el pour la disponibilit&eacute; de vos m&eacute;dicaments et vos r&eacute;servations.
          </p>

          <div class="patient-notification-permissions__card patient-notification-permissions__card--granted">
            <div class="patient-notification-permissions__card-icon">
              <lucide-icon [img]="bellIcon" [size]="16" />
            </div>
            <div class="patient-notification-permissions__card-content">
              <p class="patient-notification-permissions__card-title">Statut des notifications</p>
              <p class="patient-notification-permissions__card-value">Activ&eacute;es pour PharmaLink</p>
            </div>
          </div>

          <button type="button" class="patient-notification-permissions__primary" (click)="backToProfile()">
            Confirmer et enregistrer
          </button>
        } @else if (status() === 'denied') {
          <div class="patient-notification-permissions__icon-stack patient-notification-permissions__icon-stack--red">
            <lucide-icon [img]="xCircleIcon" [size]="52" />
          </div>

          <h3>Permission refus&eacute;e</h3>
          <p class="patient-notification-permissions__lead patient-notification-permissions__lead--denied">
            Vous avez refus&eacute; les notifications. Pour les activer, modifiez les autorisations dans les param&egrave;tres de
            votre navigateur.
          </p>

          <div class="patient-notification-permissions__note patient-notification-permissions__note--amber patient-notification-permissions__note--denied">
            <p>
              <span class="patient-notification-permissions__note-label">Comment autoriser ?</span>
              Dans votre navigateur, cliquez sur l'ic&ocirc;ne &#128274; dans la barre d'adresse &rarr; Autorisations du site &rarr; Notifications &rarr; Autoriser.
            </p>
          </div>

          <button
            type="button"
            class="patient-notification-permissions__primary patient-notification-permissions__primary--spaced"
            (click)="status.set('idle')"
          >
            R&eacute;essayer
          </button>
          <button type="button" class="patient-notification-permissions__secondary" (click)="backToProfile()">
            Retour au profil
          </button>
        } @else {
          <div class="patient-notification-permissions__icon-stack patient-notification-permissions__icon-stack--gray">
            <lucide-icon [img]="bellOffIcon" [size]="52" />
          </div>

          <h3>Notifications indisponibles</h3>
          <p class="patient-notification-permissions__lead patient-notification-permissions__lead--unavailable">
            Votre navigateur ne prend pas en charge les notifications web. Essayez avec un navigateur r&eacute;cent (Chrome, Firefox, Edge).
          </p>
          <button type="button" class="patient-notification-permissions__secondary" (click)="backToProfile()">
            Retour au profil
          </button>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .patient-notification-permissions {
        min-height: 100%;
        background: #f8fffe;
      }

      .patient-notification-permissions__header {
        position: sticky;
        top: 0;
        z-index: 10;
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 24px 20px 16px;
      }

      .patient-notification-permissions__header-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .patient-notification-permissions__back {
        width: 32px;
        height: 32px;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: #374151;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.2s ease;
      }

      .patient-notification-permissions__header h2 {
        margin: 0;
        color: #111827;
        font-size: 20px;
        font-weight: 500;
      }

      .patient-notification-permissions__body {
        padding: 32px 20px 40px;
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .patient-notification-permissions__icon-stack {
        width: 112px;
        height: 112px;
        border-radius: 999px;
        margin-bottom: 24px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-notification-permissions__icon-stack--gradient {
        background: linear-gradient(145deg, rgba(217, 119, 6, 0.2), rgba(245, 158, 11, 0.1));
      }

      .patient-notification-permissions__icon-inner {
        width: 80px;
        height: 80px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-notification-permissions__icon-inner--gradient {
        background: linear-gradient(145deg, rgba(217, 119, 6, 0.3), rgba(245, 158, 11, 0.2));
        color: #d97706;
      }

      .patient-notification-permissions__icon-stack--teal {
        background: #f0fdfa;
        color: #0ea5a4;
      }

      .patient-notification-permissions__icon-stack--red {
        background: #fef2f2;
        color: #dc2626;
      }

      .patient-notification-permissions__icon-stack--gray {
        background: #f3f4f6;
        color: #9ca3af;
      }

      h3 {
        margin: 0 0 8px;
        color: #111827;
        text-align: center;
      }

      .patient-notification-permissions__lead {
        margin: 0 0 24px;
        max-width: 320px;
        color: #6b7280;
        font-size: 14px;
        line-height: 1.6;
        text-align: center;
      }

      .patient-notification-permissions__lead--idle,
      .patient-notification-permissions__lead--unavailable {
        margin-bottom: 32px;
      }

      .patient-notification-permissions__note {
        width: 100%;
        max-width: 320px;
        border-radius: 16px;
        padding: 16px;
        display: flex;
        gap: 12px;
        align-items: flex-start;
        margin-bottom: 24px;
      }

      .patient-notification-permissions__note--idle,
      .patient-notification-permissions__note--denied {
        margin-bottom: 32px;
      }

      .patient-notification-permissions__note-icon {
        flex-shrink: 0;
        margin-top: 2px;
      }

      .patient-notification-permissions__note p {
        margin: 0;
        font-size: 13px;
        line-height: 1.6;
      }

      .patient-notification-permissions__note-label {
        font-weight: 500;
      }

      .patient-notification-permissions__note--teal {
        background: #f0fdfa;
        border: 1px solid #99f6e4;
        color: #0b8c8b;
      }

      .patient-notification-permissions__note--amber {
        background: #fff7ed;
        border: 1px solid #fde68a;
        color: #92400e;
      }

      .patient-notification-permissions__primary,
      .patient-notification-permissions__secondary {
        width: 100%;
        max-width: 320px;
        border-radius: 12px;
        border: none;
        cursor: pointer;
      }

      .patient-notification-permissions__primary {
        background: #0ea5a4;
        color: #ffffff;
        min-height: 54px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-size: 15px;
        transition: background-color 0.2s ease;
      }

      .patient-notification-permissions__primary--spaced {
        margin-bottom: 12px;
      }

      .patient-notification-permissions__primary:active {
        background: #0b8c8b;
      }

      .patient-notification-permissions__secondary {
        min-height: 48px;
        background: transparent;
        color: #6b7280;
        font-size: 14px;
        transition: background-color 0.2s ease;
      }

      .patient-notification-permissions__secondary:hover {
        background: #f3f4f6;
      }

      .patient-notification-permissions__back:active {
        background: #e5e7eb;
      }

      .patient-notification-permissions__loading {
        margin-top: 64px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 20px;
      }

      .patient-notification-permissions__loading-circle {
        width: 80px;
        height: 80px;
        border-radius: 999px;
        background: #f0fdfa;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-notification-permissions__spinner {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 4px solid #0ea5a4;
        border-top-color: transparent;
        animation: spin 0.8s linear infinite;
      }

      .patient-notification-permissions__loading-title {
        margin: 0;
        color: #374151;
        font-size: 15px;
      }

      .patient-notification-permissions__loading-text {
        margin: 0;
        max-width: 320px;
        color: #9ca3af;
        font-size: 13px;
        text-align: center;
      }

      .patient-notification-permissions__card {
        width: 100%;
        max-width: 320px;
        background: #ffffff;
        border: 1px solid #e5e7eb;
        border-radius: 16px;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
        padding: 16px;
        display: flex;
        gap: 12px;
        align-items: flex-start;
        margin-bottom: 24px;
      }

      .patient-notification-permissions__card--granted {
        margin-bottom: 32px;
      }

      .patient-notification-permissions__card-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: #f0fdfa;
        color: #0ea5a4;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-notification-permissions__card-title {
        margin: 0 0 2px;
        color: #9ca3af;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        font-size: 11px;
      }

      .patient-notification-permissions__card-content {
        flex: 1;
        min-width: 0;
      }

      .patient-notification-permissions__card-value {
        margin: 2px 0 0;
        color: #111827;
        font-size: 13px;
        line-height: 1.4;
        word-break: break-word;
      }

      @keyframes spin {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }

      button:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      @media (hover: hover) {
        .patient-notification-permissions__back:hover {
          background: #f3f4f6;
        }
      }
    `
  ],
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
