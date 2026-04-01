import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  Bell,
  Clock,
  Home,
  LogOut,
  LucideAngularModule,
  Search,
  User,
  X
} from 'lucide-angular';

import { PatientNavItem } from '../../../../core/patient/models/patient-shell.model';

@Component({
  selector: 'app-patient-sidebar',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <nav class="patient-sidebar" [class.patient-sidebar--mobile]="mobile()" aria-label="Patient navigation">
      <div class="patient-sidebar__brand-row">
        <div class="patient-sidebar__brand">
          <span class="patient-sidebar__logo" aria-hidden="true">
            <svg
              class="patient-sidebar__logo-svg"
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
          <span class="patient-sidebar__title">PharmaLink</span>
        </div>
        @if (mobile()) {
          <button
            type="button"
            class="patient-sidebar__close"
            (click)="closeClicked.emit()"
            aria-label="Fermer le menu"
          >
            <lucide-icon [img]="closeIcon" [size]="20" />
          </button>
        }
      </div>

      <ul class="patient-sidebar__menu">
        @for (item of navItems(); track item.path) {
          <li>
            <a
              [routerLink]="item.path"
              class="patient-sidebar__link"
              [class.patient-sidebar__link--active]="isActive(item.path)"
              (click)="onNavItemSelected()"
            >
              <div class="patient-sidebar__icon-wrap">
                <lucide-icon
                  [img]="iconFor(item.key)"
                  [size]="20"
                  [strokeWidth]="isActive(item.path) ? 2.2 : 1.8"
                  class="patient-sidebar__icon"
                />
                @if (item.key === 'notifications' && unreadCount() > 0) {
                  <span class="patient-sidebar__alert-badge">{{ unreadCount() }}</span>
                }
              </div>
              <span>{{ item.label }}</span>
              @if (isActive(item.path)) {
                <span class="patient-sidebar__active-bar"></span>
              }
            </a>
          </li>
        }
      </ul>

      <div class="patient-sidebar__footer">
        <button type="button" class="patient-sidebar__logout" (click)="logoutClicked.emit()">
          <lucide-icon [img]="logoutIcon" [size]="20" />
          <span>Se deconnecter</span>
        </button>
        <p class="patient-sidebar__version">PharmaLink v1.0.0</p>
      </div>
    </nav>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100vh;
      }

      .patient-sidebar {
        background: #ffffff;
        color: #374151;
        width: 100%;
        height: 100vh;
        min-height: 100vh;
        border-right: 1px solid #e5e7eb;
        padding: 0;
        display: flex;
        flex-direction: column;
      }

      .patient-sidebar__brand-row {
        padding: 24px 20px 16px;
        border-bottom: 1px solid #e5e7eb;
        background: #ffffff;
        display: flex;
        align-items: center;
      }

      .patient-sidebar__brand {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .patient-sidebar__logo {
        width: 36px;
        height: 36px;
        border-radius: 12px;
        background: #0ea5a4;
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
      }

      .patient-sidebar__logo-svg {
        width: 16px;
        height: 16px;
        display: block;
      }

      .patient-sidebar__title {
        font-size: 18px;
        font-weight: 500;
        color: #0ea5a4;
      }

      .patient-sidebar__close {
        margin-left: auto;
        width: 36px;
        height: 36px;
        border: none;
        border-radius: 12px;
        background: transparent;
        color: #6b7280;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-sidebar__menu {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin: 0;
        padding: 16px 12px 0;
        flex: 1;
      }

      .patient-sidebar__menu li {
        margin: 0;
        padding: 0;
      }

      .patient-sidebar__link {
        display: flex;
        align-items: center;
        gap: 12px;
        border-radius: 12px;
        color: #374151;
        text-decoration: none;
        padding: 10px 12px;
        position: relative;
        transition: background-color 0.2s ease, color 0.2s ease;
      }

      .patient-sidebar__link > span {
        font-size: 14px;
      }

      .patient-sidebar__link--active {
        background: #f0fdfa;
        color: #0ea5a4;
      }

      .patient-sidebar__icon-wrap {
        position: relative;
      }

      .patient-sidebar__icon {
        width: 20px;
        opacity: 0.95;
      }

      .patient-sidebar__alert-badge {
        position: absolute;
        top: -6px;
        right: -8px;
        min-width: 16px;
        height: 16px;
        border-radius: 999px;
        padding: 0 4px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: #dc2626;
        color: #ffffff;
        font-size: 10px;
      }

      .patient-sidebar__active-bar {
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 4px;
        height: 20px;
        border-radius: 0 999px 999px 0;
        background: #0ea5a4;
      }

      .patient-sidebar__footer {
        border-top: 1px solid #e5e7eb;
        padding: 12px 12px 24px;
      }

      .patient-sidebar--mobile .patient-sidebar__footer {
        padding-bottom: 32px;
      }

      .patient-sidebar__logout {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 10px;
        border: none;
        border-radius: 10px;
        color: #374151;
        background: transparent;
        padding: 10px 12px;
        cursor: pointer;
        transition: background-color 0.2s ease;
        margin-bottom: 8px;
        font-size: 14px;
      }

      .patient-sidebar__version {
        margin: 0;
        color: #9ca3af;
        font-size: 11px;
        text-align: center;
      }

      .patient-sidebar--mobile .patient-sidebar__logout {
        margin-bottom: 0;
      }

      .patient-sidebar--mobile .patient-sidebar__version {
        margin-top: 12px;
      }

      @media (hover: hover) {
        .patient-sidebar__link:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .patient-sidebar__close:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .patient-sidebar__logout:hover {
          background: #fee2e2;
          color: #b91c1c;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientSidebarComponent {
  readonly navItems = input.required<ReadonlyArray<PatientNavItem>>();
  readonly currentPath = input.required<string>();
  readonly unreadCount = input<number>(0);
  readonly mobile = input<boolean>(false);

  readonly navItemSelected = output<void>();
  readonly logoutClicked = output<void>();
  readonly closeClicked = output<void>();

  protected readonly logoutIcon = LogOut;
  protected readonly closeIcon = X;

  isActive(path: string): boolean {
    const currentPath = this.currentPath();
    return currentPath === path || currentPath.startsWith(`${path}/`);
  }

  iconFor(key: PatientNavItem['key']): typeof Home {
    switch (key) {
      case 'home':
        return Home;
      case 'search':
        return Search;
      case 'history':
        return Clock;
      case 'notifications':
        return Bell;
      default:
        return User;
    }
  }

  onNavItemSelected(): void {
    this.navItemSelected.emit();
  }
}
