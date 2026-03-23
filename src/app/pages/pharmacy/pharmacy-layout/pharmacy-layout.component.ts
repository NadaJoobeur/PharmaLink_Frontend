import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../../components/pharmacy-layout/sidebar/sidebar.component';
import { TopbarComponent } from '../../../components/pharmacy-layout/topbar/topbar.component';

@Component({
  selector: 'app-pharmacy-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  templateUrl: './pharmacy-layout.component.html',
  styleUrl: './pharmacy-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyLayoutComponent {
  readonly sidebarOpen = signal<boolean>(false);

  toggleSidebar(): void {
    this.sidebarOpen.update(open => !open);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}