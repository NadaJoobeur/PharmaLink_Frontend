import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Bell, LucideAngularModule, Menu } from 'lucide-angular';

@Component({
  selector: 'app-patient-mobile-header',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './patient-mobile-header.component.html',
  styleUrl: './patient-mobile-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientMobileHeaderComponent {
  readonly activeTitle = input.required<string>();
  readonly unreadCount = input<number>(0);

  readonly menuClicked = output<void>();

  protected readonly menuIcon = Menu;
  protected readonly bellIcon = Bell;
}

