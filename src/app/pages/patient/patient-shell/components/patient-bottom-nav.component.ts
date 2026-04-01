import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Bell, Clock, Home, LucideAngularModule, Search, User } from 'lucide-angular';

import { PatientNavItem } from '../../../../core/patient/models/patient-shell.model';

@Component({
  selector: 'app-patient-bottom-nav',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <nav class="patient-bottom-nav" aria-label="Patient bottom navigation">
      <div class="patient-bottom-nav__inner">
        @for (item of bottomNavItems(); track item.path) {
          <a
            [routerLink]="item.path"
            class="patient-bottom-nav__item"
            [class.patient-bottom-nav__item--active]="isActive(item.path)"
            (click)="navItemSelected.emit()"
          >
            <div class="patient-bottom-nav__icon-wrap">
              <lucide-icon
                [img]="iconFor(item.key)"
                [size]="22"
                [strokeWidth]="isActive(item.path) ? 2.2 : 1.8"
                class="patient-bottom-nav__icon"
              />
              @if (item.key === 'notifications' && unreadCount() > 0) {
                <span class="patient-bottom-nav__badge">{{ unreadCount() }}</span>
              }
            </div>
            <span class="patient-bottom-nav__label">{{ item.label }}</span>
            @if (isActive(item.path)) {
              <span class="patient-bottom-nav__active-strip"></span>
            }
          </a>
        }
      </div>
    </nav>
  `,
  styles: [
    `
      :host {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        z-index: 50;
      }

      .patient-bottom-nav {
        min-height: 66px;
        background: #ffffff;
        border-top: 1px solid #e5e7eb;
        padding: 8px 4px calc(8px + env(safe-area-inset-bottom));
      }

      .patient-bottom-nav__inner {
        max-width: 768px;
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-around;
      }

      .patient-bottom-nav__item {
        text-decoration: none;
        color: #6b7280;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        border-radius: 12px;
        min-width: 56px;
        padding: 6px 12px;
        position: relative;
        transition: color 0.2s ease;
      }

      .patient-bottom-nav__item--active {
        color: #0ea5a4;
      }

      .patient-bottom-nav__icon-wrap {
        position: relative;
      }

      .patient-bottom-nav__label {
        font-size: 11px;
      }

      .patient-bottom-nav__active-strip {
        position: absolute;
        top: -2px;
        left: 50%;
        transform: translateX(-50%);
        width: 24px;
        height: 2px;
        border-radius: 999px;
        background: #0ea5a4;
      }

      .patient-bottom-nav__badge {
        position: absolute;
        top: -6px;
        right: -8px;
        min-width: 16px;
        height: 16px;
        border-radius: 999px;
        padding: 0 4px;
        font-size: 10px;
        background: #dc2626;
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      @media (hover: hover) {
        .patient-bottom-nav__item:hover {
          color: #374151;
        }

        .patient-bottom-nav__item--active:hover {
          color: #0ea5a4;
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
export class PatientBottomNavComponent {
  readonly navItems = input.required<ReadonlyArray<PatientNavItem>>();
  readonly currentPath = input.required<string>();
  readonly unreadCount = input<number>(0);

  readonly navItemSelected = output<void>();

  bottomNavItems(): ReadonlyArray<PatientNavItem> {
    return this.navItems().filter((item) => item.showInBottomNav);
  }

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
}
