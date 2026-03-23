import {
  ChangeDetectionStrategy, Component, OnInit,
  inject, input
} from '@angular/core';
import{DatePipe} from '@angular/common';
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
import { RefuseReservationModalComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/refuse-reservation-modal/refuse-reservation-modal.component';
import { RefusalFormValue } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/refuse-reservation-modal/refuse-reservation-modal.component';
import { getStatusColor, getStatusLabel } from '../../../utils/reservation.utils';

@Component({
  selector: 'app-pharmacy-reservation-detail',
  standalone: true,
  providers: [ReservationDetailFacade],
  imports: [
    PatientInfoCardComponent,
    MedicationsListCardComponent,
    OrdonnancePreviewCardComponent,
    ActionSuccessBannerComponent,
    ReservationActionsPanelComponent,
    ReservationTimelineComponent,
    ExpirationInfoCardComponent,
    ConfirmReservationModalComponent,
    RefuseReservationModalComponent, DatePipe
  ],
  templateUrl: './pharmacy-reservation-detail.component.html',
  styleUrl: './pharmacy-reservation-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyReservationDetailComponent implements OnInit {

  readonly facade = inject(ReservationDetailFacade);
  private readonly route  = inject(ActivatedRoute);

  readonly getStatusLabel = getStatusLabel;
  readonly getStatusColor = getStatusColor;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.facade.loadReservation(id);
  }

  onRefuse(value: RefusalFormValue): void {
    this.facade.refuse(value);
  }
}