import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { Router } from '@angular/router';
import { Notification, NotificationType } from '../../../../../core/pharmacy/notifications/models/pharmacy-notification.model';
import { PharmacyReservationService } from '../../../../../core/pharmacy/reservations/services/pharmacy-reservation.service';
import { getLibelleStatut, Reservation, StatutReservation } from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { PharmacyStockService } from '../../../../../core/pharmacy/stock/services/pharmacy-stock.service';
import { StockAlertItem } from '../../../../../core/pharmacy/stock/models/stock.model';
import { ReclamationDetailService } from '../../../../../core/reclamation/services/reclamation-detail.service';
import { ReclamationDetail } from '../../../../../core/reclamation/models/reclamation-detail.model';

// État générique partagé par les trois pipelines de chargement.
interface LoadState<T> {
  readonly loading: boolean;
  readonly data:    T | null;
}

@Component({
  selector: 'app-notification-detail-modal',
  standalone: true,
  imports: [],
  templateUrl: './notification-detail-modal.component.html',
  styleUrl: './notification-detail-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationDetailModalComponent {

  private readonly router              = inject(Router);
  private readonly reservationService  = inject(PharmacyReservationService);
  private readonly stockService        = inject(PharmacyStockService);
  private readonly reclamationService  = inject(ReclamationDetailService);

  readonly visible      = input.required<boolean>();
  readonly notification = input<Notification | null>(null);
  readonly closed       = output<void>();
  readonly deleted      = output<string>();

  normalizeNotificationText(text: string): string {
    return text.replace(/\s*\u2014\s*/g, ': ').trim();
  }

  formatNotificationText(text: string): string {
    return text.replace(/\s*—\s*/g, ': ').trim();
  }

  // ── Pipeline réservation ────────────────────────────────────────────────────

  private readonly _reservationRefId = computed(() => {
    const n = this.notification();
    return (n?.type === 'reservation' && n.referenceId) ? n.referenceId : null;
  });

  protected readonly _reservationState = toSignal(
    toObservable(this._reservationRefId).pipe(
      switchMap(refId =>
        refId
          ? this.reservationService.getById(String(refId)).pipe(
              map(data  => ({ loading: false, data } as LoadState<Reservation>)),
              startWith({ loading: true, data: null } as LoadState<Reservation>),
              catchError(() => of({ loading: false, data: null } as LoadState<Reservation>))
            )
          : of({ loading: false, data: null } as LoadState<Reservation>)
      )
    ),
    { initialValue: { loading: false, data: null } as LoadState<Reservation> }
  );

  // ── Pipeline stock ──────────────────────────────────────────────────────────

  private readonly _stockRefId = computed(() => {
    const n = this.notification();
    return (n?.type === 'stock' && n.referenceId) ? n.referenceId : null;
  });

  protected readonly _stockState = toSignal(
    toObservable(this._stockRefId).pipe(
      switchMap(refId =>
        refId
          ? this.stockService.getById(String(refId)).pipe(
              map(data  => ({ loading: false, data } as LoadState<StockAlertItem>)),
              startWith({ loading: true, data: null } as LoadState<StockAlertItem>),
              catchError(() => of({ loading: false, data: null } as LoadState<StockAlertItem>))
            )
          : of({ loading: false, data: null } as LoadState<StockAlertItem>)
      )
    ),
    { initialValue: { loading: false, data: null } as LoadState<StockAlertItem> }
  );

  // ── Pipeline réclamation ────────────────────────────────────────────────────

  private readonly _reclamationRefId = computed(() => {
    const n = this.notification();
    if (!n || n.type !== 'reclamation') return null;

    // Priorité 1 : referenceId fourni directement par le backend.
    if (n.referenceId) return n.referenceId;

    // Priorité 2 : extraction de l'ID depuis le message "Votre réclamation #X ...".
    // Couvre les anciennes notifications créées sans referenceId en base.
    const match = n.message.match(/#(\d+)/);
    return match ? Number(match[1]) : null;
  });

  protected readonly _reclamationState = toSignal(
    toObservable(this._reclamationRefId).pipe(
      switchMap(refId =>
        refId
          ? this.reclamationService.getById(String(refId)).pipe(
              map(data  => ({ loading: false, data } as LoadState<ReclamationDetail>)),
              startWith({ loading: true, data: null } as LoadState<ReclamationDetail>),
              catchError(() => of({ loading: false, data: null } as LoadState<ReclamationDetail>))
            )
          : of({ loading: false, data: null } as LoadState<ReclamationDetail>)
      )
    ),
    { initialValue: { loading: false, data: null } as LoadState<ReclamationDetail> }
  );

  // ── Utilitaires d'affichage ──────────────────────────────────────────────────

  // Formate une date ISO en format lisible fr-TN.
  formatDate(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(iso));
  }

  // Retourne le libellé du type affiché dans le badge de la modal.
  getTypeLabel(type: NotificationType): string {
    const labels: Record<NotificationType, string> = {
      reservation: 'Réservation',
      stock:       'Stock',
      reclamation: 'Réclamation',
    };
    return labels[type] ?? type;
  }

  // Retourne la classe CSS de couleur de l'avatar et du badge selon le type.
  getAvatarClass(type: NotificationType): string {
    const classes: Record<NotificationType, string> = {
      reservation: 'notif-modal__avatar--reservation',
      stock:       'notif-modal__avatar--stock',
      reclamation: 'notif-modal__avatar--reclamation',
    };
    return classes[type] ?? '';
  }

  // Retourne libellé + classe CSS pour le badge de niveau de stock.
  getStockNiveauBadge(item: StockAlertItem): { label: string; cssClass: string } {
    if (item.stockLevel === 'rupture') {
      return { label: 'Rupture de stock', cssClass: 'statut--rupture' };
    }
    return { label: 'Stock faible', cssClass: 'statut--faible' };
  }

  // Retourne le libellé français d'un statut de réservation.
  getStatutLabel(statut: string): string {
    return getLibelleStatut(statut as StatutReservation) ?? statut;
  }

  // Retourne les couleurs inline pour le badge de statut réservation.
  getStatutBadgeStyle(statut: string): { background: string; color: string } {
    const map: Record<string, { background: string; color: string }> = {
      pending:   { background: '#FEF3C7', color: '#D97706' },
      confirmed: { background: '#DCFCE7', color: '#16A34A' },
      refused:   { background: '#FEE2E2', color: '#DC2626' },
      retrieved: { background: '#CCFBF1', color: '#0F766E' },
      expired:   { background: '#FEE2E2', color: '#DC2626' },
      cancelled: { background: '#F3F4F6', color: '#6B7280' },
    };
    return map[statut] ?? { background: '#F3F4F6', color: '#6B7280' };
  }

  // Formate le prix en dinars tunisiens avec 3 décimales.
  formatPrix(prix: number): string {
    return prix.toFixed(3) + ' DT';
  }

  // Retourne le libellé français du type de réclamation.
  getClaimTypeLabel(claimType: string, customClaimType: string | null): string {
    if (claimType === 'autre' && customClaimType) return customClaimType;
    const labels: Record<string, string> = {
      reservation_suivi:       'Réservation non mise à jour',
      medicament_indisponible: 'Médicament non trouvé ou manquant',
      ordonnance_verification: "Problème de vérification d'ordonnance",
      retard_retrait:          'Retard de traitement ou de retrait',
      facturation:             'Erreur de facturation ou de prix',
      compte_patient:          'Blocage de compte patient',
      stock_sync:              'Incohérence de stock synchronisé',
      reservation_queue:       'Problème de flux des réservations',
      assistant_access:        'Accès assistant bloqué ou limité',
      notification_bug:        'Notifications incorrectes ou dupliquées',
      catalogue_update:        'Mise à jour du catalogue impossible',
      compte_pharmacie:        'Paramètres du compte pharmacie',
      autre:                   'Autre',
    };
    return labels[claimType] ?? claimType;
  }

  // Retourne libellé + couleurs inline pour le badge de statut réclamation.
  getReclamationStatutBadge(status: string): { label: string; background: string; color: string } {
    const map: Record<string, { label: string; background: string; color: string }> = {
      nouvelle:  { label: 'Nouvelle',   background: '#FEF3C7', color: '#D97706' },
      en_cours:  { label: 'En cours',   background: '#EFF6FF', color: '#2563EB' },
      traitee:   { label: 'Traitée',    background: '#DCFCE7', color: '#16A34A' },
    };
    return map[status] ?? { label: status, background: '#F3F4F6', color: '#6B7280' };
  }

  // ── Navigation ───────────────────────────────────────────────────────────────

  goToStock(): void {
    this.closed.emit();
    this.router.navigate(['/pharmacy/stock']);
  }

  goToReservation(referenceId: number | null): void {
    if (!referenceId) return;
    this.closed.emit();
    this.router.navigate(['/pharmacy/reservations', referenceId]);
  }

  goToReclamation(): void {
    const referenceId = this._reclamationRefId();

    this.closed.emit();

    if (referenceId) {
      this.router.navigate(['/pharmacy/reclamations'], {
        queryParams: {
          history: 'open',
          highlight: String(referenceId)
        }
      });
      return;
    }

    this.router.navigate(['/pharmacy/reclamations'], {
      queryParams: { history: 'open' }
    });
  }

  // ── Actions ──────────────────────────────────────────────────────────────────

  onDelete(): void {
    const notif = this.notification();
    if (!notif) return;
    this.deleted.emit(notif.id);
    this.closed.emit();
  }
}
