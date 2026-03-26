import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Bell, ChevronDown, LucideAngularModule, Menu, User } from 'lucide-angular';

import { AdminShellProfile } from '../../../../core/admin/models/admin-shell.model';

@Component({
  selector: 'app-admin-topbar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './admin-topbar.component.html',
  styleUrl: './admin-topbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminTopbarComponent {
  readonly title = input.required<string>();
  readonly profile = input.required<AdminShellProfile>();
  readonly profileOpen = input<boolean>(false);
  readonly hasNotifications = input<boolean>(false);

  readonly openMenu = output<void>();
  readonly toggleProfileMenu = output<void>();
  readonly closeProfileMenu = output<void>();
  readonly logout = output<void>();

  readonly menuIcon = Menu;
  readonly bellIcon = Bell;
  readonly userIcon = User;
  readonly chevronIcon = ChevronDown;
}
