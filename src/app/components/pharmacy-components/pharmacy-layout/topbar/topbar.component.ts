import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TopbarComponent {
  private readonly router = inject(Router);

  readonly title = input<string>('Tableau de bord');
  readonly subtitle = input<string>('');
  readonly unreadCount = input<number>(0);
  readonly menuToggle = output<void>();

  readonly pharmacistName = 'Dr. Hassan El Fassi';
  readonly pharmacistEmail = 'pharmacien.demo@pharmalink.tn';
  readonly pharmacistRole = 'Pharmacien';
  readonly pharmacyName = 'Pharmacie Al Amal';

  readonly profileOpen = signal(false);

  readonly initials = computed(() => {
    const parts = this.pharmacistName.trim().split(' ').filter(Boolean);
    return parts
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? '')
      .join('');
  });

  onMenuToggle(): void {
    this.menuToggle.emit();
  }

  toggleProfileMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.profileOpen.update(value => !value);
  }

  closeProfileMenu(): void {
    this.profileOpen.set(false);
  }

  goToSettings(): void {
    this.closeProfileMenu();
    this.router.navigate(['/pharmacy/settings']);
  }

  logout(): void {
    this.closeProfileMenu();
    this.router.navigate(['/auth/login']);
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.closeProfileMenu();
  }
}