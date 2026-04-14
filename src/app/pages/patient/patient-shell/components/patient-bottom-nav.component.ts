import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  Bell,
  Clock,
  Home,
  LucideAngularModule,
  MessageSquareWarning,
  Search,
  User
} from 'lucide-angular';

import { PatientNavItem } from '../../../../../core/patient/models/patient-shell.model';

@Component({
  selector: 'app-patient-bottom-nav',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './patient-bottom-nav.component.html',
  styleUrl: './patient-bottom-nav.component.scss',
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
      case 'claim':
        return MessageSquareWarning;
      default:
        return User;
    }
  }
}
