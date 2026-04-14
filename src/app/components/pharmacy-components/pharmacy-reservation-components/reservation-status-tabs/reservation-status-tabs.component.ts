import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output
} from '@angular/core';
import {
  ReservationStatus,
  ReservationStatusTab
} from '../../../../../models/reservation-status-tabs.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reservation-status-tabs',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './reservation-status-tabs.component.html',
  styleUrl: './reservation-status-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReservationStatusTabsComponent {
  readonly activeStatus = input<ReservationStatus>('all');

  readonly counts = input<Record<ReservationStatus, number>>({
    all: 0,
    en_attente: 0,
    confirmee: 0,
    recuperee: 0,
    refusee: 0,
    expiree: 0,
    annulee: 0
  });

  readonly statusChange = output<ReservationStatus>();

  readonly tabs = computed<readonly ReservationStatusTab[]>(() => [
    {
      value: 'all',
      label: 'Toutes',
      count: this.counts().all
    },
    {
      value: 'en_attente',
      label: 'En attente',
      count: this.counts().en_attente
    },
    {
      value: 'confirmee',
      label: 'Confirmées',
      count: this.counts().confirmee
    },
    {
      value: 'recuperee',
      label: 'Récupérées',
      count: this.counts().recuperee
    },
    {
      value: 'refusee',
      label: 'Refusées',
      count: this.counts().refusee
    },
    {
      value: 'expiree',
      label: 'Expirées',
      count: this.counts().expiree
    },
    {
      value: 'annulee',
      label: 'Annulées',
      count: this.counts().annulee
    }
  ]);

  onSelect(status: ReservationStatus): void {
    this.statusChange.emit(status);
  }
}