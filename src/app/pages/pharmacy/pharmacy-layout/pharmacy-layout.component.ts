import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../../components/pharmacy-components/pharmacy-layout/sidebar/sidebar.component';
import { TopbarComponent } from '../../../components/pharmacy-components/pharmacy-layout/topbar/topbar.component';
import { PageTitleService } from '../../../services/page-title.service';

@Component({
  selector: 'app-pharmacy-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  templateUrl: './pharmacy-layout.component.html',
  styleUrl: './pharmacy-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyLayoutComponent {
  private readonly pageTitleService = inject(PageTitleService);

  readonly sidebarOpen = signal<boolean>(false);
  readonly title       = this.pageTitleService.title;
  readonly subtitle    = this.pageTitleService.subtitle;

  toggleSidebar(): void { this.sidebarOpen.update(open => !open); }
  closeSidebar(): void  { this.sidebarOpen.set(false); }
}


