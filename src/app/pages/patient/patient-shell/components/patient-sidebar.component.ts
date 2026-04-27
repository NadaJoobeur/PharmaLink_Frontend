import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  Bell,
  Clock,
  Home,
  LogOut,
  LucideAngularModule,
  Menu,
  MessageSquareWarning,
  Search,
  User
} from 'lucide-angular';

import { PatientNavItem } from '../../../../../core/patient/models/patient-shell.model';

@Component({
  selector: 'app-patient-sidebar',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './patient-sidebar.component.html',
  styleUrl: './patient-sidebar.component.scss',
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
  protected readonly closeIcon = Menu;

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

  onNavItemSelected(): void {
    this.navItemSelected.emit();
  }
}
