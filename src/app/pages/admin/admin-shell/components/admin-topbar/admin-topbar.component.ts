import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChevronDown, LogOut, LucideAngularModule, Settings, ShieldCheck, User } from 'lucide-angular';

import { environment } from '../../../../../../environments/environment';
import { AdminShellProfile } from '../../../../../../core/admin/models/admin-shell.model';

@Component({
  selector: 'app-admin-topbar',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './admin-topbar.component.html',
  styleUrl: './admin-topbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminTopbarComponent {
  readonly title          = input.required<string>();
  readonly profile        = input.required<AdminShellProfile>();
  readonly profileOpen    = input<boolean>(false);
  readonly hasNotifications = input<boolean>(false);

  readonly openMenu           = output<void>();
  readonly toggleProfileMenu  = output<void>();
  readonly closeProfileMenu   = output<void>();
  readonly logout             = output<void>();

  readonly userIcon     = User;
  readonly chevronIcon  = ChevronDown;
  readonly settingsIcon = Settings;
  readonly logoutIcon   = LogOut;
  readonly shieldIcon   = ShieldCheck;

  readonly currentDate: string = this.formatDate();

  readonly greeting: string = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Bonjour';
    if (h < 18) return 'Bon après-midi';
    return 'Bonsoir';
  })();

  readonly photoUrl = computed(() => {
    const path = this.profile().photoPath;
    return path ? `${environment.apiBaseUrl}/uploads/${path}` : null;
  });

  readonly initials = computed(() =>
    this.profile().name
      .split(' ')
      .map((w) => w.trim())
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('')
  );

  readonly firstName = computed(() => {
    const parts = this.profile().name.trim().split(/\s+/);
    return parts[0] ?? this.profile().name;
  });

  private formatDate(): string {
    const now  = new Date();
    const day  = now.toLocaleDateString('fr-FR', { weekday: 'long' });
    const rest = now.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    return `${day.charAt(0).toUpperCase() + day.slice(1)}, ${rest}`;
  }
}