import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Info,
  LucideAngularModule,
  MapPin,
  Minus,
  Pill,
  Plus,
  XCircle
} from 'lucide-angular';
import { map } from 'rxjs';
import { firstValueFrom, timer } from 'rxjs';

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { ReservationMedication } from '../../../../core/patient/models/reservation.model';

@Component({
  selector: 'app-patient-reserve-page',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    @if (isSuccess()) {
      <section class="patient-reserve-success">
        <div class="patient-reserve-success__badge">
          <lucide-icon [img]="checkCircleIcon" [size]="40" />
        </div>
        <h2>Reservation envoyee</h2>
        <p>En attente de validation par la pharmacie</p>
        <small>Sous reserve de validation par la pharmacie.</small>

        @if (pharmacy(); as pharmacy) {
          <article class="patient-reserve-success__card">
            <div>
              <lucide-icon [img]="mapPinIcon" [size]="14" />
              <span>{{ pharmacy.name }}</span>
            </div>
            <div>
              <lucide-icon [img]="clockIcon" [size]="13" />
              <span>Retrait avant le {{ formatDeadlineWithHour(deadlineIso()) }}</span>
            </div>
            @if (facade.hasScannedOrdonnance()) {
              <div>
                <lucide-icon [img]="fileTextIcon" [size]="13" />
                <span>Ordonnance jointe automatiquement</span>
              </div>
            }
          </article>
        }

        <button type="button" class="patient-reserve-success__primary" (click)="goTo('/patient/history')">
          Voir mes reservations
        </button>
        <button type="button" class="patient-reserve-success__ghost" (click)="goTo('/patient/home')">
          Retour a l'accueil
        </button>
      </section>
    } @else {
      @if (pharmacy(); as pharmacy) {
        <div class="patient-reserve">
          <header>
            <div>
              <button type="button" (click)="goBack()" aria-label="Retour">
                <lucide-icon [img]="arrowLeftIcon" [size]="22" />
              </button>
              <div>
                <h3>Creer une reservation</h3>
                <p>{{ pharmacy.name }}</p>
              </div>
            </div>
          </header>

          <section class="patient-reserve__content">
            <article class="patient-reserve__pharmacy-card">
              <div>
                <span><lucide-icon [img]="mapPinIcon" [size]="18" /></span>
                <div>
                  <h4>{{ pharmacy.name }}</h4>
                  <p>{{ pharmacy.address }}</p>
                  <small [class.patient-reserve__hours--open]="pharmacy.openNow">
                    <lucide-icon [img]="clockIcon" [size]="12" />
                    {{ pharmacy.openNow ? 'Ouvert' : 'Ferme' }} - {{ pharmacy.hours }}
                  </small>
                </div>
              </div>
            </article>

            @if (facade.hasScannedOrdonnance()) {
              <article class="patient-reserve__ordonnance">
                <lucide-icon [img]="fileTextIcon" [size]="18" />
                <div>
                  <p>Ordonnance jointe</p>
                  <small>L'ordonnance scannee sera automatiquement jointe a cette reservation.</small>
                </div>
              </article>
            }

            <h4 class="patient-reserve__section">Medicaments selectionnes</h4>

            @if (selectedMeds().length === 0) {
              <div class="patient-reserve__empty">
                <lucide-icon [img]="pillIcon" [size]="24" />
                <p>Aucun medicament selectionne</p>
              </div>
            } @else {
              <div class="patient-reserve__meds">
                @for (selected of selectedMeds(); track selected.medicationId) {
                  @if (facade.getMedicationById(selected.medicationId); as medication) {
                    <article>
                      <div class="patient-reserve__meds-top">
                        <div>
                          <p>{{ medication.name }}</p>
                          <small>{{ medication.dci }} - {{ medication.dosage }}</small>
                        </div>
                        @if (stockInfo(selected.medicationId).available) {
                          <span class="patient-reserve__stock patient-reserve__stock--ok">
                            <lucide-icon [img]="checkCircleIcon" [size]="11" /> Disponible
                          </span>
                        } @else {
                          <span class="patient-reserve__stock patient-reserve__stock--ko">
                            <lucide-icon [img]="xCircleIcon" [size]="11" /> Non disponible
                          </span>
                        }
                      </div>

                      <div class="patient-reserve__quantity">
                        <span>Quantite</span>
                        <div>
                          <button type="button" (click)="updateQuantity(selected.medicationId, -1)">
                            <lucide-icon [img]="minusIcon" [size]="14" />
                          </button>
                          <strong>{{ selected.quantity }}</strong>
                          <button type="button" (click)="updateQuantity(selected.medicationId, 1)">
                            <lucide-icon [img]="plusIcon" [size]="14" />
                          </button>
                        </div>
                      </div>
                    </article>
                  }
                }
              </div>
            }

            @if (availableMeds().length > 0) {
              <div class="patient-reserve__add-wrap">
                <p>Ajouter un medicament disponible</p>
                <div>
                  @for (medication of availableMeds().slice(0, 5); track medication.id) {
                    <button type="button" (click)="addMedication(medication.id)">
                      <lucide-icon [img]="plusIcon" [size]="12" /> {{ medication.name }}
                    </button>
                  }
                </div>
              </div>
            }

            <article class="patient-reserve__deadline">
              <lucide-icon [img]="infoIcon" [size]="18" />
              <div>
                <p>Delai de recuperation</p>
                <small>
                  Retrait avant le <strong>{{ formatDeadlineDay(deadlineIso()) }} a 18h00</strong>
                </small>
              </div>
            </article>

            <article class="patient-reserve__warning">
              <lucide-icon [img]="warningIcon" [size]="18" />
              <p>
                Sous reserve de validation par la pharmacie. La reservation ne constitue pas
                un achat garanti.
              </p>
            </article>
          </section>

          <footer>
            @if (showConfirm()) {
              <div>
                <button type="button" class="patient-reserve__cancel" (click)="showConfirm.set(false)">
                  Annuler
                </button>
                <button type="button" class="patient-reserve__confirm" [disabled]="isSubmitting()" (click)="submit()">
                  @if (isSubmitting()) {
                    <span class="patient-reserve__spinner"></span>
                  } @else {
                    Confirmer
                  }
                </button>
              </div>
            } @else {
              <button
                type="button"
                class="patient-reserve__send"
                [disabled]="selectedMeds().length === 0"
                (click)="showConfirm.set(true)"
              >
                Envoyer la reservation
                <lucide-icon [img]="chevronRightIcon" [size]="18" />
              </button>
            }
          </footer>
        </div>
      } @else {
        <div class="patient-reserve-empty">Pharmacie introuvable</div>
      }
    }
  `,
  styles: [
    `
      .patient-reserve {
        min-height: 100%;
        background: #f8fffe;
      }

      header {
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 16px;
      }

      header > div {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      header button {
        border: none;
        background: transparent;
        width: 36px;
        height: 36px;
        margin-left: -6px;
        color: #374151;
      }

      header h3 {
        margin: 0;
        color: #111827;
        font-size: 20px;
      }

      header p {
        margin: 2px 0 0;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-reserve__content {
        padding: 16px 20px 120px;
      }

      .patient-reserve__pharmacy-card {
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
        padding: 14px;
      }

      .patient-reserve__pharmacy-card > div {
        display: flex;
        gap: 10px;
      }

      .patient-reserve__pharmacy-card span {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        background: #f0fdfa;
        color: #0ea5a4;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .patient-reserve__pharmacy-card h4 {
        margin: 0;
        color: #111827;
        font-size: 15px;
      }

      .patient-reserve__pharmacy-card p {
        margin: 4px 0;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-reserve__pharmacy-card small {
        color: #dc2626;
        font-size: 12px;
        display: inline-flex;
        gap: 4px;
        align-items: center;
      }

      .patient-reserve__hours--open {
        color: #16a34a !important;
      }

      .patient-reserve__ordonnance {
        margin-top: 14px;
        border-radius: 16px;
        background: #dbeafe;
        padding: 14px;
        display: flex;
        gap: 10px;
        color: #2563eb;
      }

      .patient-reserve__ordonnance p {
        margin: 0;
        color: #1d4ed8;
        font-size: 14px;
      }

      .patient-reserve__ordonnance small {
        color: #374151;
        font-size: 13px;
      }

      .patient-reserve__section {
        margin: 18px 0 10px;
        color: #111827;
        font-size: 17px;
      }

      .patient-reserve__empty {
        border-radius: 16px;
        background: #f3f4f6;
        padding: 24px;
        text-align: center;
        color: #6b7280;
      }

      .patient-reserve__empty p {
        margin: 8px 0 0;
        font-size: 14px;
      }

      .patient-reserve__meds {
        display: grid;
        gap: 8px;
      }

      .patient-reserve__meds article {
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        padding: 14px;
      }

      .patient-reserve__meds-top {
        display: flex;
        justify-content: space-between;
        gap: 10px;
      }

      .patient-reserve__meds-top p {
        margin: 0;
        color: #111827;
        font-size: 14px;
      }

      .patient-reserve__meds-top small {
        color: #6b7280;
        font-size: 12px;
      }

      .patient-reserve__stock {
        border-radius: 999px;
        padding: 2px 8px;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11px;
      }

      .patient-reserve__stock--ok {
        background: rgba(22, 163, 74, 0.12);
        color: #16a34a;
      }

      .patient-reserve__stock--ko {
        background: rgba(220, 38, 38, 0.1);
        color: #dc2626;
      }

      .patient-reserve__quantity {
        margin-top: 10px;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .patient-reserve__quantity > span {
        color: #6b7280;
        font-size: 13px;
      }

      .patient-reserve__quantity > div {
        margin-left: auto;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .patient-reserve__quantity button {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        color: #6b7280;
      }

      .patient-reserve__quantity button:last-child {
        border-color: rgba(14, 165, 164, 0.3);
        background: #f0fdfa;
        color: #0ea5a4;
      }

      .patient-reserve__quantity strong {
        min-width: 16px;
        text-align: center;
        color: #111827;
        font-size: 14px;
      }

      .patient-reserve__add-wrap {
        margin-top: 14px;
      }

      .patient-reserve__add-wrap p {
        margin: 0 0 8px;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-reserve__add-wrap > div {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .patient-reserve__add-wrap button {
        border-radius: 999px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        color: #374151;
        padding: 6px 10px;
        font-size: 13px;
        display: inline-flex;
        gap: 4px;
        align-items: center;
      }

      .patient-reserve__deadline {
        margin-top: 16px;
        border-radius: 16px;
        background: #eff6ff;
        color: #2563eb;
        padding: 14px;
        display: flex;
        gap: 10px;
      }

      .patient-reserve__deadline p {
        margin: 0;
        color: #1d4ed8;
        font-size: 14px;
      }

      .patient-reserve__deadline small {
        color: #374151;
        font-size: 13px;
      }

      .patient-reserve__warning {
        margin-top: 14px;
        border-radius: 16px;
        background: #fef3c7;
        color: #92400e;
        padding: 14px;
        display: flex;
        gap: 10px;
      }

      .patient-reserve__warning p {
        margin: 0;
        font-size: 13px;
      }

      footer {
        position: fixed;
        bottom: 68px;
        left: 0;
        right: 0;
        z-index: 40;
        background: #ffffff;
        border-top: 1px solid #e5e7eb;
        padding: 14px 20px;
      }

      footer > div {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      .patient-reserve__send,
      .patient-reserve__confirm,
      .patient-reserve__cancel {
        border-radius: 12px;
        padding: 14px;
      }

      .patient-reserve__send {
        width: 100%;
        border: none;
        background: #0ea5a4;
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }

      .patient-reserve__send:disabled {
        opacity: 0.5;
      }

      .patient-reserve__cancel {
        border: 1px solid #e5e7eb;
        background: #ffffff;
        color: #374151;
      }

      .patient-reserve__confirm {
        border: none;
        background: #0ea5a4;
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }

      .patient-reserve__confirm:disabled {
        opacity: 0.7;
      }

      .patient-reserve__spinner {
        width: 20px;
        height: 20px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-top-color: #ffffff;
        border-radius: 999px;
        animation: spin 1s linear infinite;
      }

      .patient-reserve-success {
        min-height: 100%;
        padding: 32px 20px;
        background: #f8fffe;
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .patient-reserve-success__badge {
        width: 80px;
        height: 80px;
        border-radius: 999px;
        background: #dcfce7;
        color: #16a34a;
        display: grid;
        place-items: center;
      }

      .patient-reserve-success h2 {
        margin: 16px 0 6px;
        color: #111827;
        text-align: center;
      }

      .patient-reserve-success p {
        margin: 0;
        color: #6b7280;
        text-align: center;
      }

      .patient-reserve-success small {
        color: #9ca3af;
        margin-top: 4px;
        text-align: center;
      }

      .patient-reserve-success__card {
        margin: 20px 0;
        width: min(100%, 520px);
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        padding: 14px;
      }

      .patient-reserve-success__card > div {
        display: flex;
        align-items: center;
        gap: 6px;
        color: #374151;
        font-size: 14px;
      }

      .patient-reserve-success__card > div + div {
        margin-top: 8px;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-reserve-success__card > div:last-child {
        color: #2563eb;
      }

      .patient-reserve-success__primary,
      .patient-reserve-success__ghost {
        width: min(100%, 520px);
        border-radius: 12px;
        padding: 14px;
      }

      .patient-reserve-success__primary {
        border: none;
        background: #0ea5a4;
        color: #ffffff;
      }

      .patient-reserve-success__ghost {
        margin-top: 10px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        color: #374151;
      }

      .patient-reserve-empty {
        min-height: 320px;
        display: grid;
        place-items: center;
        color: #6b7280;
      }

      button {
        cursor: pointer;
      }

      button:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (min-width: 768px) {
        footer {
          bottom: 0;
          left: 16rem;
        }

        .patient-reserve__content,
        .patient-reserve-success {
          max-width: 960px;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientReservePageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly facade = inject(PatientAppFacade);

  readonly pharmacyId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('pharmacyId') ?? '')),
    { initialValue: '' }
  );

  readonly showConfirm = signal(false);
  readonly isSubmitting = signal(false);
  readonly isSuccess = signal(false);
  readonly selectedMeds = signal<ReadonlyArray<ReservationMedication>>([]);
  readonly passedMedicationIds = signal<ReadonlyArray<string>>(this.readMedicationIdsFromState());

  readonly pharmacy = computed(() => this.facade.getPharmacyById(this.pharmacyId()));
  readonly deadlineIso = computed(() => {
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 1);
    deadline.setHours(18, 0, 0, 0);
    return deadline.toISOString();
  });

  readonly availablePassedMedicationIds = computed(() => {
    const pharmacy = this.pharmacy();
    if (!pharmacy) {
      return [];
    }

    const medicationIds = this.passedMedicationIds().length
      ? this.passedMedicationIds()
      : this.facade.selectedMedications();

    return medicationIds.filter((medicationId) =>
      pharmacy.medications.some((stock) => stock.medicationId === medicationId && stock.available)
    );
  });

  readonly availableMeds = computed(() => {
    const pharmacy = this.pharmacy();
    if (!pharmacy) {
      return [];
    }

    return pharmacy.medications
      .filter(
        (stock) =>
          stock.available && !this.selectedMeds().some((selected) => selected.medicationId === stock.medicationId)
      )
      .map((stock) => this.facade.getMedicationById(stock.medicationId))
      .filter((medication): medication is NonNullable<typeof medication> => Boolean(medication));
  });

  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly mapPinIcon = MapPin;
  protected readonly clockIcon = Clock;
  protected readonly fileTextIcon = FileText;
  protected readonly pillIcon = Pill;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly xCircleIcon = XCircle;
  protected readonly minusIcon = Minus;
  protected readonly plusIcon = Plus;
  protected readonly infoIcon = Info;
  protected readonly warningIcon = AlertTriangle;
  protected readonly chevronRightIcon = ChevronRight;

  constructor() {
    effect(
      () => {
        if (this.selectedMeds().length > 0) {
          return;
        }

        const initial = this.availablePassedMedicationIds().map((medicationId) => ({
          medicationId,
          quantity: 1
        }));

        this.selectedMeds.set(initial);
      },
      { allowSignalWrites: true }
    );
  }

  goBack(): void {
    history.back();
  }

  goTo(path: string): void {
    void this.router.navigateByUrl(path);
  }

  stockInfo(medicationId: string): { available: boolean } {
    const pharmacy = this.pharmacy();
    if (!pharmacy) {
      return { available: false };
    }

    const stock = pharmacy.medications.find((medication) => medication.medicationId === medicationId);
    return { available: Boolean(stock?.available) };
  }

  updateQuantity(medicationId: string, delta: number): void {
    this.selectedMeds.update((current) =>
      current
        .map((medication) =>
          medication.medicationId === medicationId
            ? { ...medication, quantity: Math.max(0, medication.quantity + delta) }
            : medication
        )
        .filter((medication) => medication.quantity > 0)
    );
  }

  addMedication(medicationId: string): void {
    if (this.selectedMeds().some((medication) => medication.medicationId === medicationId)) {
      return;
    }

    this.selectedMeds.update((current) => [...current, { medicationId, quantity: 1 }]);
  }

  async submit(): Promise<void> {
    const pharmacy = this.pharmacy();
    if (!pharmacy || this.selectedMeds().length === 0 || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    await firstValueFrom(timer(1500));

    this.facade.addReservation({
      id: `res-${Date.now()}`,
      pharmacyId: pharmacy.id,
      medications: this.selectedMeds(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      deadline: this.deadlineIso(),
      statusHistory: [{ status: 'pending', date: new Date().toISOString() }],
      hasOrdonnance: this.facade.hasScannedOrdonnance()
    });

    this.isSubmitting.set(false);
    this.isSuccess.set(true);
  }

  formatDeadlineWithHour(deadline: string): string {
    return new Date(deadline).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDeadlineDay(deadline: string): string {
    return new Date(deadline).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  }

  private readMedicationIdsFromState(): ReadonlyArray<string> {
    const state = history.state as { medicationIds?: unknown };
    if (!Array.isArray(state.medicationIds)) {
      return [];
    }

    return state.medicationIds.filter((value): value is string => typeof value === 'string');
  }
}
