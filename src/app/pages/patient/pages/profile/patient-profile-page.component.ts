import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  Bell,
  ChevronRight,
  LucideAngularModule,
  MapPin,
  MessageSquareWarning,
  User
} from 'lucide-angular';

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';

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

  readonly sections: ReadonlyArray<ProfileMenuSection> = [
    {
      title: 'Compte',
      items: [
        {
          icon: User,
          label: 'Modifier Informations Personnelles',
          color: '#0EA5A4',
          path: '/patient/edit-personal-info'
        },
        {
          icon: MapPin,
          label: 'Permission de Localisation',
          color: '#2563EB',
          path: '/patient/location-permission'
        },
        {
          icon: Bell,
          label: 'Permission de Notifications',
          color: '#D97706',
          path: '/patient/notification-permission'
        }
      ]
    },
    {
      title: 'Aide',
      items: [
        {
          icon: MessageSquareWarning,
          label: 'Faire une r\u00e9clamation',
          color: '#D97706',
          path: '/patient/submit-claim'
        }
      ]
    }
  ];

  protected readonly chevronRightIcon = ChevronRight;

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

