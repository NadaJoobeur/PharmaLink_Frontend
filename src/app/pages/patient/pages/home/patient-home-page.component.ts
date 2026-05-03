import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Camera, ChevronRight, LucideAngularModule, Package, Search } from 'lucide-angular';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { StatusBadgeComponent } from '../../../../shared/components/patient/status-badge/status-badge.component';

@Component({
  selector: 'app-patient-home-page',
  standalone: true,
  imports: [LucideAngularModule, StatusBadgeComponent],
  templateUrl: './patient-home-page.component.html',
  styleUrl: './patient-home-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientHomePageComponent {
  private readonly router = inject(Router);
  private readonly patientFacade = inject(PatientAppFacade);

  readonly greeting = computed(() => {
    const hour = new Date().getHours();

    if (hour < 12) {
      return 'Bonjour';
    }

    if (hour < 18) {
      return 'Bon après-midi';
    }

    return 'Bonsoir';
  });

  readonly firstName = computed(() => this.patientFacade.userName.split(' ')[0]);
  readonly activeReservations = this.patientFacade.activeReservations;

  protected readonly searchIcon = Search;
  protected readonly cameraIcon = Camera;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly packageIcon = Package;

  goTo(path: string): void {
    void this.router.navigateByUrl(path);
  }

  pharmacyName(pharmacyId: string): string {
    return this.patientFacade.getPharmacyNameById(pharmacyId);
  }

  medicationName(medicationId: string): string {
    return this.patientFacade.getMedicationNameById(medicationId);
  }

  formatDeadline(deadline: string): string {
    return new Date(deadline).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
