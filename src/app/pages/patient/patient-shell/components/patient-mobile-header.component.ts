import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Bell, LucideAngularModule, Menu } from 'lucide-angular';

@Component({
  selector: 'app-patient-mobile-header',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <header class="patient-mobile-header">
      <button
        type="button"
        class="patient-mobile-header__menu"
        aria-label="Open patient menu"
        (click)="menuClicked.emit()"
      >
        <lucide-icon [img]="menuIcon" [size]="22" />
      </button>

      <div class="patient-mobile-header__brand">
        <span class="patient-mobile-header__logo" aria-hidden="true">
          <svg
            class="patient-mobile-header__logo-svg"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
            <path d="m8.5 8.5 7 7" />
          </svg>
        </span>
        <p class="patient-mobile-header__title">PharmaLink</p>
      </div>

      @if (unreadCount() > 0) {
        <a routerLink="/patient/notifications" class="patient-mobile-header__notif" aria-label="Open alerts">
          <lucide-icon [img]="bellIcon" [size]="20" />
          <span class="patient-mobile-header__badge">{{ unreadCount() }}</span>
        </a>
      }
    </header>
  `,
  styles: [
    `
      :host {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 40;
      }

      .patient-mobile-header {
        min-height: 56px;
        padding: 8px 16px;
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        color: #374151;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .patient-mobile-header__brand {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      .patient-mobile-header__logo {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        background: #0ea5a4;
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
      }

      .patient-mobile-header__logo-svg {
        width: 13px;
        height: 13px;
        display: block;
      }

      .patient-mobile-header__menu,
      .patient-mobile-header__notif {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        border: 1px solid transparent;
        background: transparent;
        color: #374151;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
      }

      .patient-mobile-header__menu {
        margin-left: -4px;
      }

      .patient-mobile-header__notif {
        margin-left: auto;
      }

      .patient-mobile-header__title {
        margin: 0;
        color: #0ea5a4;
        font-size: 16px;
        font-weight: 600;
      }

      .patient-mobile-header__badge {
        position: absolute;
        top: 0;
        right: 0;
        min-width: 16px;
        height: 16px;
        border-radius: 999px;
        padding: 0 3px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        font-weight: 700;
        color: #ffffff;
        background: #dc2626;
      }

      @media (hover: hover) {
        .patient-mobile-header__menu:hover,
        .patient-mobile-header__notif:hover {
          background: #f3f4f6;
        }
      }

      @media (min-width: 768px) {
        :host {
          display: none;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientMobileHeaderComponent {
  readonly activeTitle = input.required<string>();
  readonly unreadCount = input<number>(0);

  readonly menuClicked = output<void>();

  protected readonly menuIcon = Menu;
  protected readonly bellIcon = Bell;
}
