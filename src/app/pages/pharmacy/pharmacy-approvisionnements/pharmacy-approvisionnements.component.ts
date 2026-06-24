import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';
import { PharmacyApprovisionnementService } from '../../../../core/pharmacy/approvisionnements/services/pharmacy-approvisionnement.service';
import {
  DemandeApprovisionnementStaff,
  FiltreStatutDemandeStaff,
  StatutDemandeStaff,
  TraiterDemandePayload,
} from '../../../../core/pharmacy/approvisionnements/models/pharmacy-approvisionnement.model';
import { ApprovisionnementPageHeaderComponent } from '../../../components/pharmacy-components/pharmacy-approvisionnement-components/approvisionnement-page-header/approvisionnement-page-header.component';
import { ApprovisionnementSearchBarComponent } from '../../../components/pharmacy-components/pharmacy-approvisionnement-components/approvisionnement-search-bar/approvisionnement-search-bar.component';
import { ApprovisionnementStatusTabsComponent } from '../../../components/pharmacy-components/pharmacy-approvisionnement-components/approvisionnement-status-tabs/approvisionnement-status-tabs.component';
import { ApprovisionnementListComponent } from '../../../components/pharmacy-components/pharmacy-approvisionnement-components/approvisionnement-list/approvisionnement-list.component';
import { ApprovisionnementDetailModalComponent } from '../../../components/pharmacy-components/pharmacy-approvisionnement-components/approvisionnement-detail-modal/approvisionnement-detail-modal.component';
import { ApprovisionnementProcessModalComponent } from '../../../components/pharmacy-components/pharmacy-approvisionnement-components/approvisionnement-process-modal/approvisionnement-process-modal.component';
import { ApprovisionnementDeleteConfirmModalComponent } from '../../../components/pharmacy-components/pharmacy-approvisionnement-components/approvisionnement-delete-confirm-modal/approvisionnement-delete-confirm-modal.component';
import { ApprovisionnementOrdonnanceViewerModalComponent } from '../../../components/pharmacy-components/pharmacy-approvisionnement-components/approvisionnement-ordonnance-viewer-modal/approvisionnement-ordonnance-viewer-modal.component';

@Component({
  selector: 'app-pharmacy-approvisionnements',
  standalone: true,
  imports: [
    ApprovisionnementPageHeaderComponent,
    ApprovisionnementSearchBarComponent,
    ApprovisionnementStatusTabsComponent,
    ApprovisionnementListComponent,
    ApprovisionnementDetailModalComponent,
    ApprovisionnementProcessModalComponent,
    ApprovisionnementDeleteConfirmModalComponent,
    ApprovisionnementOrdonnanceViewerModalComponent,
  ],
  templateUrl: './pharmacy-approvisionnements.component.html',
  styleUrl: './pharmacy-approvisionnements.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyApprovisionnementsComponent implements OnInit, OnDestroy {
  private readonly service = inject(PharmacyApprovisionnementService);
  private readonly titleService = inject(PageTitleService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly routeApprovisionnementId = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('approvisionnementId'))),
    { initialValue: this.route.snapshot.queryParamMap.get('approvisionnementId') }
  );

  readonly recherche = signal('');
  readonly filtreActif = signal<FiltreStatutDemandeStaff>('all');
  readonly demandes = signal<readonly DemandeApprovisionnementStaff[]>([]);
  readonly chargement = signal(false);
  readonly erreurChargement = signal<string | null>(null);

  readonly demandeEnDetailId = signal<number | null>(null);
  readonly demandeEnDetail = computed(() => {
    const id = this.demandeEnDetailId();
    if (id == null) {
      return null;
    }

    return this.demandes().find((item) => item.id === id) ?? null;
  });

  readonly demandeATraiter = signal<DemandeApprovisionnementStaff | null>(null);
  readonly enTraitement = signal(false);
  readonly erreurAction = signal<string | null>(null);

  readonly demandeASupprimer = signal<DemandeApprovisionnementStaff | null>(null);
  readonly suppressionEnCours = signal(false);
  readonly erreurSuppression = signal<string | null>(null);

  readonly voirOrdonnanceModal = signal(false);
  readonly chargementOrdonnance = signal(false);
  readonly erreurOrdonnance = signal<string | null>(null);
  readonly ordonnancePreviewUrl = signal<string | null>(null);

  constructor() {
    effect(() => {
      const approvisionnementId = this.routeApprovisionnementId();

      if (!approvisionnementId) {
        return;
      }

      const demande = this.demandes().find((item) => String(item.id) === approvisionnementId);

      if (!demande) {
        return;
      }

      this.ouvrirDetail(demande);

      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { approvisionnementId: null },
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
    });
  }

  ngOnInit(): void {
    this.titleService.set('Approvisionnements');
    this.chargerDemandes();
  }

  ngOnDestroy(): void {
    this.revoquerOrdonnancePreview();
  }

  readonly demandesFiltrees = computed(() => {
    const recherche = this.recherche().trim().toLowerCase();
    const filtreActif = this.filtreActif();

    return this.demandes().filter((demande) => {
      const detailsProduit = [
        demande.nomMedicament,
        demande.formePharmaceutique,
        demande.dose,
        demande.unite
      ]
        .filter((value) => typeof value === 'string' && value.trim().length > 0)
        .join(' ')
        .toLowerCase();

      const correspondRecherche =
        !recherche ||
        this.patientNomComplet(demande).toLowerCase().includes(recherche) ||
        detailsProduit.includes(recherche) ||
        demande.message?.toLowerCase().includes(recherche) ||
        demande.notePharmacien?.toLowerCase().includes(recherche);

      const correspondFiltre = filtreActif === 'all' || demande.statut === filtreActif;
      return correspondRecherche && correspondFiltre;
    });
  });

  readonly compteursStatuts = computed((): Record<FiltreStatutDemandeStaff, number> => ({
    all: this.demandes().length,
    en_attente: this.compterParStatut('en_attente'),
    acceptee: this.compterParStatut('acceptee'),
    disponible: this.compterParStatut('disponible'),
    refusee: this.compterParStatut('refusee'),
    annulee: this.compterParStatut('annulee')
  }));

  ouvrirDetail(demande: DemandeApprovisionnementStaff): void {
    this.demandeEnDetailId.set(demande.id);
  }

  fermerDetail(): void {
    this.demandeEnDetailId.set(null);
  }

  ouvrirTraitement(demande: DemandeApprovisionnementStaff): void {
    this.erreurAction.set(null);
    this.demandeATraiter.set(demande);
  }

  fermerTraitement(): void {
    if (this.enTraitement()) {
      return;
    }

    this.demandeATraiter.set(null);
    this.erreurAction.set(null);
  }

  confirmerTraitement(payload: TraiterDemandePayload): void {
    const demande = this.demandeATraiter();

    if (!demande || this.enTraitement()) {
      return;
    }

    this.enTraitement.set(true);
    this.erreurAction.set(null);

    this.service.traiterDemande(demande.id, payload).subscribe({
      next: (resultat) => {
        this.enTraitement.set(false);
        this.demandeATraiter.set(null);
        this.demandes.update((liste) =>
          liste.map((item) => (item.id === resultat.id ? resultat : item))
        );
      },
      error: (error: Error) => {
        this.erreurAction.set(error.message?.trim() || 'Impossible de traiter cette demande.');
        this.enTraitement.set(false);
      },
    });
  }

  ouvrirSuppression(demande: DemandeApprovisionnementStaff): void {
    this.erreurSuppression.set(null);
    this.demandeASupprimer.set(demande);
  }

  fermerSuppression(): void {
    if (this.suppressionEnCours()) {
      return;
    }

    this.demandeASupprimer.set(null);
    this.erreurSuppression.set(null);
  }

  confirmerSuppression(): void {
    const demande = this.demandeASupprimer();

    if (!demande || this.suppressionEnCours()) {
      return;
    }

    this.suppressionEnCours.set(true);
    this.erreurSuppression.set(null);

    this.service.deleteDemande(demande.id).subscribe({
      next: () => {
        this.suppressionEnCours.set(false);
        this.demandeASupprimer.set(null);
        this.demandes.update((liste) => liste.filter((item) => item.id !== demande.id));

        if (this.demandeEnDetailId() === demande.id) {
          this.demandeEnDetailId.set(null);
        }
      },
      error: (error: Error) => {
        this.erreurSuppression.set(error.message?.trim() || 'Impossible de supprimer cette demande.');
        this.suppressionEnCours.set(false);
      },
    });
  }

  ouvrirOrdonnance(demande: DemandeApprovisionnementStaff): void {
    if (!demande.ordonnanceId) {
      return;
    }

    this.voirOrdonnanceModal.set(true);
    this.chargementOrdonnance.set(true);
    this.erreurOrdonnance.set(null);
    this.revoquerOrdonnancePreview();

    this.service.getOrdonnanceBlob(demande.id).subscribe({
      next: (blob) => {
        const objectUrl = URL.createObjectURL(blob);
        this.ordonnancePreviewUrl.set(objectUrl);
        this.chargementOrdonnance.set(false);
      },
      error: (error: Error) => {
        this.erreurOrdonnance.set(error.message?.trim() || 'Impossible de recuperer l ordonnance.');
        this.chargementOrdonnance.set(false);
      },
    });
  }

  ouvrirOrdonnanceDepuisDetail(): void {
    const demande = this.demandeEnDetail();
    if (!demande) {
      return;
    }

    this.ouvrirOrdonnance(demande);
  }

  ouvrirOrdonnanceDepuisTraitement(): void {
    const demande = this.demandeATraiter();
    if (!demande) {
      return;
    }

    this.ouvrirOrdonnance(demande);
  }

  fermerOrdonnance(): void {
    this.voirOrdonnanceModal.set(false);
    this.chargementOrdonnance.set(false);
    this.erreurOrdonnance.set(null);
    this.revoquerOrdonnancePreview();
  }

  private chargerDemandes(): void {
    this.chargement.set(true);
    this.erreurChargement.set(null);

    this.service.getDemandes().subscribe({
      next: (data) => {
        this.demandes.set(data);
        this.chargement.set(false);
      },
      error: (error: Error) => {
        this.erreurChargement.set(error.message?.trim() || 'Impossible de charger les demandes.');
        this.chargement.set(false);
      },
    });
  }

  private compterParStatut(statut: StatutDemandeStaff): number {
    return this.demandes().filter((demande) => demande.statut === statut).length;
  }

  private patientNomComplet(demande: DemandeApprovisionnementStaff): string {
    return `${demande.patientPrenom} ${demande.patientNom}`.trim();
  }

  private revoquerOrdonnancePreview(): void {
    const previewUrl = this.ordonnancePreviewUrl();

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      this.ordonnancePreviewUrl.set(null);
    }
  }
}