import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { ChevronRight, Clock, Inbox, LucideAngularModule, Package, PackageSearch, X } from 'lucide-angular';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import {
  DemandeApprovisionnement,
  StatutDemande
} from '../../../../../core/patient/models/demande-approvisionnement.model';
import { ReservationStatus } from '../../../../../core/patient/models/reservation.model';
import { PatientApprovisionnementService } from '../../../../../core/patient/services/patient-approvisionnement.service';
import { PatientApprovisionnementDetailModalComponent } from '../../../../components/patient-components/patient-approvisionnement-detail-modal/patient-approvisionnement-detail-modal.component';
import { StatusBadgeComponent } from '../../../../shared/components/patient/status-badge/status-badge.component';

interface HistoryFilterOption {
  readonly label: string;
  readonly value: ReservationStatus | 'all';
}

interface DemandeFilterOption {
  readonly label: string;
  readonly value: StatutDemande | 'all';
}

type OngletActif = 'reservations' | 'demandes';

@Component({
  selector: 'app-patient-history-page',
  standalone: true,
  imports: [LucideAngularModule, StatusBadgeComponent, PatientApprovisionnementDetailModalComponent],
  templateUrl: './patient-history-page.component.html',
  styleUrl: './patient-history-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientHistoryPageComponent {
  readonly facade = inject(PatientAppFacade);
  private readonly router = inject(Router);
  private readonly approvisionnementService = inject(PatientApprovisionnementService);

  readonly ongletActif = signal<OngletActif>('reservations');
  readonly selectedFilter = signal<ReservationStatus | 'all'>('all');
  readonly selectedDemandeFilter = signal<StatutDemande | 'all'>('all');
  readonly enAnnulation = signal<number | null>(null);
  readonly demandeSelectionnee = signal<DemandeApprovisionnement | null>(null);

  private readonly refreshDemandes = signal(0);

  readonly filterOptions: ReadonlyArray<HistoryFilterOption> = [
    { label: 'Toutes', value: 'all' },
    { label: 'En cours', value: 'pending' },
    { label: 'Confirmées', value: 'confirmed' },
    { label: 'Recuperées', value: 'retrieved' },
    { label: 'Expirées', value: 'expired' }
  ];

  readonly demandeFilterOptions: ReadonlyArray<DemandeFilterOption> = [
    { label: 'Toutes', value: 'all' },
    { label: 'En attente', value: 'en_attente' },
    { label: 'Acceptées', value: 'acceptee' },
    { label: 'Disponibles', value: 'disponible' },
    { label: 'Refusées', value: 'refusee' },
    { label: 'Annulées', value: 'annulee' }
  ];

  readonly filteredReservations = computed(() => {
    const filter = this.selectedFilter();
    if (filter === 'all') {
      return this.facade.reservations();
    }

    return this.facade.reservations().filter((reservation) => reservation.status === filter);
  });

  readonly demandes = toSignal(
    toObservable(this.refreshDemandes).pipe(
      switchMap(() => this.approvisionnementService.getMesDemandes())
    ),
    { initialValue: [] as ReadonlyArray<DemandeApprovisionnement> }
  );

  readonly demandesFiltrees = computed(() => {
    const filter = this.selectedDemandeFilter();
    if (filter === 'all') {
      return this.demandes();
    }

    return this.demandes().filter((demande) => demande.statut === filter);
  });

  protected readonly packageIcon = Package;
  protected readonly clockIcon = Clock;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly inboxIcon = Inbox;
  protected readonly packageSearchIcon = PackageSearch;
  protected readonly closeIcon = X;

  openReservation(reservationId: string): void {
    void this.router.navigate(['/patient/reservation', reservationId]);
  }

  ouvrirDemande(demande: DemandeApprovisionnement): void {
    this.demandeSelectionnee.set(demande);
  }

  fermerDemandeDetails(): void {
    this.demandeSelectionnee.set(null);
  }

  annulerDemande(id: number): void {
    if (this.enAnnulation() !== null) {
      return;
    }

    this.enAnnulation.set(id);
    this.approvisionnementService.annulerDemande(id).subscribe((succes) => {
      this.enAnnulation.set(null);

      if (!succes) {
        return;
      }

      if (this.demandeSelectionnee()?.id === id) {
        this.demandeSelectionnee.set(null);
      }

      this.refreshDemandes.update((value) => value + 1);
    });
  }

  statutLabel(statut: StatutDemande): string {
    const labels: Record<StatutDemande, string> = {
      en_attente: 'En attente',
      acceptee: 'Acceptée',
      disponible: 'Disponible',
      refusee: 'Refusée',
      annulee: 'Annulée'
    };

    return labels[statut] ?? statut;
  }

  statutClass(statut: StatutDemande): string {
    const classes: Record<StatutDemande, string> = {
      en_attente: 'statut--attente',
      acceptee: 'statut--acceptee',
      disponible: 'statut--disponible',
      refusee: 'statut--refusee',
      annulee: 'statut--annulee'
    };

    return classes[statut] ?? '';
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDemandeDetails(demande: DemandeApprovisionnement): string {
    const dosage = [demande.dose, demande.unite]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' ');

    return [demande.formePharmaceutique, dosage]
      .filter((value) => typeof value === 'string' && value.trim().length > 0)
      .join(' - ');
  }
}
