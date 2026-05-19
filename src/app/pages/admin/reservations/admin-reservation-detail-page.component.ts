import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

import { ActionSuccessBannerComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/action-success-banner/action-success-banner.component';
import { ConfirmReservationModalComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/confirm-reservation-modal/confirm-reservation-modal.component';
import { ExpirationInfoCardComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/expiration-info-card/expiration-info-card.component';
import { MedicationsListCardComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/medications-list-card/medications-list-card.component';
import { OrdonnancePreviewCardComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/ordonnance-preview-card/ordonnance-preview-card.component';
import { PatientInfoCardComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/patient-info-card/patient-info-card.component';
import {
  RefusalFormValue,
  RefuseReservationModalComponent
} from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/refuse-reservation-modal/refuse-reservation-modal.component';
import { ReservationActionsPanelComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/reservation-actions-panel/reservation-actions-panel.component';
import { ReservationTimelineComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/reservation-timeline/reservation-timeline.component';
import {
  StatutReservation,
  getCouleurStatut,
  getLibelleStatut
} from '../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { AdminReservationDetailFacade } from './admin-reservation-detail.facade';

@Component({
  selector: 'app-admin-reservation-detail-page',
  standalone: true,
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
    RefuseReservationModalComponent
  ],
  templateUrl: './admin-reservation-detail-page.component.html',
  styleUrl: './admin-reservation-detail-page.component.scss',
  providers: [AdminReservationDetailFacade],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminReservationDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly facade = inject(AdminReservationDetailFacade);

  readonly getLibelleStatut = getLibelleStatut;
  readonly getCouleurStatut = getCouleurStatut;

  ngOnInit(): void {
    const reservationId = this.route.snapshot.paramMap.get('id');

    if (reservationId) {
      this.facade.loadReservation(reservationId);
    }
  }

  onRefuse(value: RefusalFormValue): void {
    this.facade.refuse(value);
  }

  onStatusSelected(status: StatutReservation): void {
    this.facade.handleStatusSelection(status);
  }
}
