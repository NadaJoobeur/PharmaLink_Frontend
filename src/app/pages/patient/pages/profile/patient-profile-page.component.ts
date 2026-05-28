import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  ChevronRight,
  LucideAngularModule,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User
} from 'lucide-angular';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';

interface ProfileMenuItem {
  readonly icon: typeof User;
  readonly label: string;
  readonly color: string;
  readonly path?: string;
}

interface ProfileMenuSection {
  readonly title: string;
  readonly items: ReadonlyArray<ProfileMenuItem>;
}

@Component({
  selector: 'app-patient-profile-page',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './patient-profile-page.component.html',
  styleUrl: './patient-profile-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientProfilePageComponent {
  readonly facade = inject(PatientAppFacade);
  private readonly router = inject(Router);

  readonly userName = computed(() => this.facade.userName);
  readonly userEmail = computed(() => this.facade.userEmail);
  readonly userPhone = computed(() => this.facade.profile()?.phone?.trim() || 'Non renseigné');
  readonly userAddress = computed(() => {
    const profile = this.facade.profile();

    if (!profile) {
      return 'Adresse non renseignée';
    }

    const addressParts = [profile.city, 'Tunisie']
      .map((value) => value.trim())
      .filter((value) => value.length > 0);

    return addressParts.length > 0
      ? addressParts.join(', ')
      : 'Adresse non renseignée';
  });

  readonly sections: ReadonlyArray<ProfileMenuSection> = [
    {
      title: 'Compte',
      items: [
        {
          icon: User,
          label: 'Modifier les informations personnelles',
          color: '#0F766E',
          path: '/patient/edit-personal-info'
        },
        {
          icon: ShieldCheck,
          label: 'Sécurité du compte',
          color: '#0F766E',
          path: '/patient/account-security'
        }
      ]
    }
  ];

  protected readonly chevronRightIcon = ChevronRight;
  protected readonly mailIcon = Mail;
  protected readonly phoneIcon = Phone;
  protected readonly mapPinIcon = MapPin;

  initials(): string {
    return this.facade.userName
      .split(' ')
      .map((name) => name[0])
      .join('');
  }

  onMenuItemClick(item: ProfileMenuItem): void {
    if (!item.path) {
      return;
    }

    void this.router.navigateByUrl(item.path);
  }
}
