import {
  ChangeDetectionStrategy, Component, OnInit,
  inject
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

import { ReservationDetailFacade } from './reservation-detail.facade';
import { PatientInfoCardComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/patient-info-card/patient-info-card.component';
import { MedicationsListCardComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/medications-list-card/medications-list-card.component';
import { OrdonnancePreviewCardComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/ordonnance-preview-card/ordonnance-preview-card.component';
import { ActionSuccessBannerComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/action-success-banner/action-success-banner.component';
import { ReservationActionsPanelComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/reservation-actions-panel/reservation-actions-panel.component';
import { ReservationTimelineComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/reservation-timeline/reservation-timeline.component';
import { ExpirationInfoCardComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/expiration-info-card/expiration-info-card.component';
import { ConfirmReservationModalComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/confirm-reservation-modal/confirm-reservation-modal.component';
import {
  RefusalFormValue,
  RefuseReservationModalComponent
} from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/refuse-reservation-modal/refuse-reservation-modal.component';
import {
  getLibelleStatut,
  StatutReservation,
} from '../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { AdminStatusBadgeComponent } from '../../../shared/components/admin/admin-status-badge/admin-status-badge.component';

interface StyleBadge {
  readonly bgClass:   string;
  readonly textClass: string;
}

@Component({
  selector: 'app-pharmacy-reservation-detail',
  standalone: true,
  providers: [ReservationDetailFacade],
  imports: [
    DatePipe,
    PatientInfoCardComponent,
    MedicationsListCardComponent,
    OrdonnancePreviewCardComponent,
    ActionSuccessBannerComponent,
    ReservationActionsPanelComponent,
    ReservationTimelineComponent,
    ExpirationInfoCardComponent,
    ConfirmReservationModalComponent,
    RefuseReservationModalComponent,
    AdminStatusBadgeComponent,
  ],
  templateUrl: './pharmacy-reservation-detail.component.html',
  styleUrl: './pharmacy-reservation-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyReservationDetailComponent implements OnInit {

  readonly facade = inject(ReservationDetailFacade);
  private readonly route = inject(ActivatedRoute);

  readonly getLibelleStatut = getLibelleStatut;

  getStatusStyle(statut: StatutReservation): StyleBadge {
    switch (statut) {
      case StatutReservation.Confirmee: return { bgClass: 'status-success-bg', textClass: 'status-success-text' };
      case StatutReservation.EnAttente: return { bgClass: 'status-warning-bg', textClass: 'status-warning-text' };
      case StatutReservation.Refusee:
      case StatutReservation.Expiree:   return { bgClass: 'status-danger-bg',  textClass: 'status-danger-text'  };
      case StatutReservation.Recuperee: return { bgClass: 'status-teal-bg',    textClass: 'status-teal-text'    };
      default:                          return { bgClass: 'status-neutral-bg', textClass: 'status-neutral-text' };
    }
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.facade.chargerReservation(id);
  }

  onRefuse(value: RefusalFormValue): void {
    this.facade.refuser(value);
  }

  naviguerVersStock(nomMedicament: string | null): void {
    this.facade.allerAuStock(nomMedicament);
  }
}