import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  Bell,
  ChevronRight,
  LucideAngularModule,
  MapPin,
  MessageSquareWarning,
  User
} from 'lucide-angular';

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';

interface ProfileMenuItem {
  readonly icon: typeof User;
  readonly label: string;
  readonly color: string;
  readonly path?: string;
}

interface ProfileMenuSection {
  readonly title: string;
  readonly items: ReadonlyArray<ProfileMenuItem>;
}

@Component({
  selector: 'app-patient-profile-page',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="patient-profile">
      <header>
        <h2>Profil</h2>

        <div class="patient-profile__identity">
          <span>{{ initials() }}</span>
          <div>
            <h3>{{ facade.userName }}</h3>
            <p>sarah.martin&#64;email.com</p>
          </div>
        </div>
      </header>

      <section class="patient-profile__body">
        @for (section of sections; track section.title) {
          <article class="patient-profile__section">
            <p class="patient-profile__section-title">{{ section.title }}</p>
            <div class="patient-profile__menu">
              @for (item of section.items; track item.label; let idx = $index) {
                <button
                  type="button"
                  [class.patient-profile__menu-item--last]="idx === section.items.length - 1"
                  (click)="onMenuItemClick(item)"
                >
                  <span [style.backgroundColor]="item.color + '15'">
                    <lucide-icon [img]="item.icon" [size]="16" [style.color]="item.color" />
                  </span>
                  <strong>{{ item.label }}</strong>
                  <lucide-icon [img]="chevronRightIcon" [size]="16" />
                </button>
              }
            </div>
          </article>
        }

        <p class="patient-profile__footer">PharmaLink v1.0.0 &mdash; Vos donn&eacute;es sont prot&eacute;g&eacute;es</p>
      </section>
    </div>
  `,
  styles: [
    `
      .patient-profile {
        min-height: 100%;
        background: #f8fffe;
      }

      header {
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 24px 20px 20px;
      }

      header > h2 {
        margin: 0;
        color: #111827;
        font-size: 20px;
        font-weight: 500;
      }

      .patient-profile__identity {
        margin-top: 20px;
        display: flex;
        align-items: center;
        gap: 16px;
      }

      .patient-profile__identity > span {
        width: 64px;
        height: 64px;
        border-radius: 16px;
        background: linear-gradient(145deg, #0ea5a4, #0b8c8b);
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
      }

      .patient-profile__identity h3 {
        margin: 0;
        color: #111827;
        font-size: 18px;
        font-weight: 500;
      }

      .patient-profile__identity p {
        margin: 2px 0 0;
        color: #6b7280;
        font-size: 14px;
      }

      .patient-profile__body {
        padding: 16px 20px 32px;
      }

      .patient-profile__section {
        margin-bottom: 20px;
      }

      .patient-profile__section:last-child {
        margin-bottom: 0;
      }

      .patient-profile__section-title {
        margin: 0 0 8px;
        color: #6b7280;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        font-size: 12px;
      }

      .patient-profile__menu {
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .patient-profile__menu button {
        width: 100%;
        border: none;
        border-bottom: 1px solid #f3f4f6;
        background: #ffffff;
        padding: 14px 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        transition: background-color 0.2s ease;
      }

      .patient-profile__menu-item--last {
        border-bottom: none !important;
      }

      .patient-profile__menu button > span {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-profile__menu button > strong {
        flex: 1;
        text-align: left;
        color: #374151;
        font-size: 14px;
        font-weight: 500;
      }

      .patient-profile__menu button > lucide-icon:last-child {
        color: #d1d5db;
      }

      .patient-profile__footer {
        margin: 24px 0 0;
        text-align: center;
        color: #9ca3af;
        font-size: 11px;
      }

      button {
        cursor: pointer;
      }

      button:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      @media (hover: hover) {
        .patient-profile__menu button:hover {
          background: #f9fafb;
        }
      }

      .patient-profile__menu button:active {
        background: #f3f4f6;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientProfilePageComponent {
  readonly facade = inject(PatientAppFacade);
  private readonly router = inject(Router);

  readonly sections: ReadonlyArray<ProfileMenuSection> = [
    {
      title: 'Compte',
      items: [
        {
          icon: User,
          label: 'Modifier Informations Personnelles',
          color: '#0EA5A4',
          path: '/patient/edit-personal-info'
        },
        {
          icon: MapPin,
          label: 'Permission de Localisation',
          color: '#2563EB',
          path: '/patient/location-permission'
        },
        {
          icon: Bell,
          label: 'Permission de Notifications',
          color: '#D97706',
          path: '/patient/notification-permission'
        }
      ]
    },
    {
      title: 'Aide',
      items: [
        {
          icon: MessageSquareWarning,
          label: 'Faire une r\u00e9clamation',
          color: '#D97706',
          path: '/patient/submit-claim'
        }
      ]
    }
  ];

  protected readonly chevronRightIcon = ChevronRight;

  initials(): string {
    return this.facade.userName
      .split(' ')
      .map((name) => name[0])
      .join('');
  }

  onMenuItemClick(item: ProfileMenuItem): void {
    if (!item.path) {
      return;
    }

    void this.router.navigateByUrl(item.path);
  }
}
