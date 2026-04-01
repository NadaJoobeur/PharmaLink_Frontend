import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Router } from '@angular/router';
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
  selector: 'app-patient-default-address-page',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="patient-default-address">
      <header class="patient-default-address__header">
        <div class="patient-default-address__header-row">
          <button type="button" class="patient-default-address__back" (click)="backToProfile()" aria-label="Retour au profil">
            <lucide-icon [img]="chevronLeftIcon" [size]="20" />
          </button>
          <h2>Permission de Localisation</h2>
        </div>
      </header>

      <div class="patient-default-address__body">
        @if (status() === 'idle') {
          <div class="patient-default-address__icon-stack patient-default-address__icon-stack--gradient">
            <div class="patient-default-address__icon-inner patient-default-address__icon-inner--gradient">
              <lucide-icon [img]="mapPinIcon" [size]="38" />
            </div>
          </div>

          <h3>Activer la localisation</h3>
          <p class="patient-default-address__lead">
            PharmaLink a besoin d'acceder a votre position pour definir votre adresse par defaut et trouver les
            pharmacies proches de vous.
          </p>

          <div class="patient-default-address__note patient-default-address__note--teal">
            <lucide-icon [img]="shieldCheckIcon" [size]="18" />
            <p>
              Votre position est utilisee uniquement pour cette fonctionnalite. Elle n'est jamais partagee sans
              votre consentement.
            </p>
          </div>

          <button type="button" class="patient-default-address__primary" (click)="requestLocation()">
            <lucide-icon [img]="navigationIcon" [size]="16" />
            Autoriser la localisation
          </button>
          <button type="button" class="patient-default-address__secondary" (click)="backToProfile()">Plus tard</button>
        } @else if (status() === 'loading') {
          <div class="patient-default-address__loading">
            <div class="patient-default-address__loading-circle">
              <span class="patient-default-address__spinner"></span>
            </div>
            <p class="patient-default-address__loading-title">Localisation en cours&hellip;</p>
            <p class="patient-default-address__loading-text">
              Veuillez accepter la demande d'autorisation qui s'affiche dans votre navigateur.
            </p>
          </div>
        } @else if (status() === 'granted') {
          <div class="patient-default-address__icon-stack patient-default-address__icon-stack--teal">
            <lucide-icon [img]="checkCircleIcon" [size]="52" />
          </div>

          <h3>Position d&eacute;tect&eacute;e</h3>
          <p class="patient-default-address__lead">Votre adresse par d&eacute;faut a &eacute;t&eacute; mise &agrave; jour avec succ&egrave;s.</p>

          <div class="patient-default-address__card">
            <div class="patient-default-address__card-icon">
              <lucide-icon [img]="mapPinIcon" [size]="16" />
            </div>
            <div>
              <p class="patient-default-address__card-title">Adresse d&eacute;tect&eacute;e</p>
              <p class="patient-default-address__card-value">{{ address() }}</p>
            </div>
          </div>

          <button type="button" class="patient-default-address__primary" (click)="backToProfile()">
            Confirmer et enregistrer
          </button>
        } @else if (status() === 'denied') {
          <div class="patient-default-address__icon-stack patient-default-address__icon-stack--red">
            <lucide-icon [img]="xCircleIcon" [size]="52" />
          </div>

          <h3>Permission refus&eacute;e</h3>
          <p class="patient-default-address__lead">
            Vous avez refus&eacute; l'acc&egrave;s &agrave; votre position. Pour l'activer, modifiez les autorisations dans les param&egrave;tres
            de votre navigateur.
          </p>

          <div class="patient-default-address__note patient-default-address__note--amber">
            <p>
              <span class="patient-default-address__note-label">Comment autoriser ?</span>
              Dans votre navigateur, cliquez sur l'ic&ocirc;ne &#128274; dans la barre d'adresse &rarr; Autorisations du site &rarr; Localisation &rarr; Autoriser.
            </p>
          </div>

          <button type="button" class="patient-default-address__primary" (click)="status.set('idle')">R&eacute;essayer</button>
          <button type="button" class="patient-default-address__secondary" (click)="backToProfile()">Retour au profil</button>
        } @else {
          <div class="patient-default-address__icon-stack patient-default-address__icon-stack--gray">
            <lucide-icon [img]="mapPinIcon" [size]="52" />
          </div>

          <h3>Localisation indisponible</h3>
          <p class="patient-default-address__lead">
            Votre navigateur ne prend pas en charge la g&eacute;olocalisation. Veuillez saisir votre adresse manuellement.
          </p>

          <button type="button" class="patient-default-address__secondary" (click)="backToProfile()">Retour au profil</button>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .patient-default-address {
        min-height: 100%;
        background: #f8fffe;
      }

      .patient-default-address__header {
        position: sticky;
        top: 0;
        z-index: 10;
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 24px 20px 16px;
      }

      .patient-default-address__header-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .patient-default-address__back {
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

      .patient-default-address__header h2 {
        margin: 0;
        color: #111827;
        font-size: 20px;
        font-weight: 500;
      }

      .patient-default-address__body {
        padding: 32px 20px 40px;
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .patient-default-address__icon-stack {
        width: 112px;
        height: 112px;
        border-radius: 999px;
        margin-bottom: 24px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-default-address__icon-stack--gradient {
        background: linear-gradient(145deg, rgba(14, 165, 164, 0.2), rgba(37, 99, 235, 0.1));
      }

      .patient-default-address__icon-inner {
        width: 80px;
        height: 80px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-default-address__icon-inner--gradient {
        background: linear-gradient(145deg, rgba(14, 165, 164, 0.3), rgba(37, 99, 235, 0.2));
        color: #0ea5a4;
      }

      .patient-default-address__icon-stack--teal {
        background: #f0fdfa;
        color: #0ea5a4;
      }

      .patient-default-address__icon-stack--red {
        background: #fef2f2;
        color: #dc2626;
      }

      .patient-default-address__icon-stack--gray {
        background: #f3f4f6;
        color: #9ca3af;
      }

      h3 {
        margin: 0 0 8px;
        color: #111827;
        text-align: center;
      }

      .patient-default-address__lead {
        margin: 0 0 24px;
        max-width: 320px;
        color: #6b7280;
        font-size: 14px;
        line-height: 1.6;
        text-align: center;
      }

      .patient-default-address__note {
        width: 100%;
        max-width: 320px;
        border-radius: 16px;
        padding: 16px;
        display: flex;
        gap: 12px;
        align-items: flex-start;
        margin-bottom: 24px;
      }

      .patient-default-address__note p {
        margin: 0;
        font-size: 13px;
        line-height: 1.6;
      }

      .patient-default-address__note-label {
        font-weight: 500;
      }

      .patient-default-address__note--teal {
        background: #f0fdfa;
        border: 1px solid #99f6e4;
        color: #0b8c8b;
      }

      .patient-default-address__note--amber {
        background: #fff7ed;
        border: 1px solid #fde68a;
        color: #92400e;
      }

      .patient-default-address__primary,
      .patient-default-address__secondary {
        width: 100%;
        max-width: 320px;
        border-radius: 12px;
        border: none;
        cursor: pointer;
      }

      .patient-default-address__primary {
        background: #0ea5a4;
        color: #ffffff;
        min-height: 54px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-size: 15px;
        margin-bottom: 12px;
        transition: background-color 0.2s ease;
      }

      .patient-default-address__primary:active {
        background: #0b8c8b;
      }

      .patient-default-address__secondary {
        min-height: 48px;
        background: transparent;
        color: #6b7280;
        font-size: 14px;
        transition: background-color 0.2s ease;
      }

      .patient-default-address__secondary:hover {
        background: #f3f4f6;
      }

      .patient-default-address__back:active {
        background: #e5e7eb;
      }

      .patient-default-address__loading {
        margin-top: 64px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 20px;
      }

      .patient-default-address__loading-circle {
        width: 80px;
        height: 80px;
        border-radius: 999px;
        background: #f0fdfa;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-default-address__spinner {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 4px solid #0ea5a4;
        border-top-color: transparent;
        animation: spin 0.8s linear infinite;
      }

      .patient-default-address__loading-title {
        margin: 0;
        color: #374151;
        font-size: 15px;
      }

      .patient-default-address__loading-text {
        margin: 0;
        max-width: 320px;
        color: #9ca3af;
        font-size: 13px;
        text-align: center;
      }

      .patient-default-address__card {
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

      .patient-default-address__card-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: #eff6ff;
        color: #2563eb;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-default-address__card-title {
        margin: 0;
        color: #9ca3af;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        font-size: 11px;
      }

      .patient-default-address__card-value {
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
        .patient-default-address__back:hover {
          background: #f3f4f6;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientDefaultAddressPageComponent {
  readonly status = signal<Status>('idle');
  readonly address = signal<string | null>(null);

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly mapPinIcon = MapPin;
  protected readonly navigationIcon = Navigation;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly xCircleIcon = XCircle;
  protected readonly shieldCheckIcon = ShieldCheck;

  constructor(private readonly router: Router) {}

  backToProfile(): void {
    void this.router.navigateByUrl('/patient/profile');
  }

  requestLocation(): void {
    if (!navigator.geolocation) {
      this.status.set('unavailable');
      return;
    }

    this.status.set('loading');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = (await response.json()) as { display_name?: string };
          this.address.set(data.display_name ?? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        } catch {
          this.address.set(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        }

        this.status.set('granted');
      },
      () => {
        this.status.set('denied');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }
}
