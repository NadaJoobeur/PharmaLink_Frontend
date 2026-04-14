import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { PatientShellFacade } from '../../../../core/patient/facades/patient-shell.facade';
import { PatientMobileHeaderComponent } from './components/patient-mobile-header.component';
import { PatientSidebarComponent } from './components/patient-sidebar.component';

@Component({
  selector: 'app-patient-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    PatientSidebarComponent,
    PatientMobileHeaderComponent
  ],
  templateUrl: './patient-shell.component.html',
  styleUrl: './patient-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientShellComponent {
  private readonly facade = inject(PatientShellFacade);

  readonly navItems = this.facade.navItems;
  readonly mobileMenuOpen = this.facade.mobileMenuOpen;
  readonly unreadCount = this.facade.unreadCount;
  readonly currentPath = this.facade.currentPath;
  readonly activeTitle = this.facade.activeTitle;

  toggleMobileMenu(): void {
    this.facade.toggleMobileMenu();
  }

  closeMobileMenu(): void {
    this.facade.closeMobileMenu();
  }

  logout(): void {
    this.facade.logout();
  }
}
