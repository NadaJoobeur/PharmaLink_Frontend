import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthHeaderComponent } from '../../../components/auth-header/auth-header.component';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [AuthHeaderComponent, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminShellComponent {}
