import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  ChevronRight,
  Crop,
  LucideAngularModule,
  Pill,
  Plus,
  RotateCcw,
  Shield,
  Upload,
  X
} from 'lucide-angular';

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';
import { ScanResult, ScanStep } from '../../../../core/patient/models/scan.model';

const SCAN_STEPS: ReadonlyArray<ScanStep> = ['capture', 'adjust', 'extract', 'validate'];

const STEP_LABELS: Readonly<Record<ScanStep, string>> = {
  capture: 'Capturer',
  adjust: 'Ajuster',
  extract: 'Extraction',
  validate: 'Validation'
};

const SIMULATED_OCR_RESULTS: ReadonlyArray<ScanResult> = [
  { id: 'med1', name: 'Doliprane 1000mg', matched: true, medicationId: 'med1' },
  { id: 'med5', name: 'Augmentin 1g/125mg', matched: true, medicationId: 'med5' },
  { id: 'med8', name: 'Ventoline 100\u00b5g', matched: true, medicationId: 'med8' }
];

@Component({
  selector: 'app-patient-scan-page',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="patient-scan">
      <header>
        <div class="patient-scan__top">
          <button type="button" (click)="goBack()" aria-label="Retour">
            <lucide-icon [img]="arrowLeftIcon" [size]="22" />
          </button>
          <h3>Scanner une ordonnance</h3>
        </div>

        <div class="patient-scan__steps">
          @for (stepName of steps; track stepName; let index = $index) {
            <div class="patient-scan__step-wrap">
              <div class="patient-scan__step">
                <span [class.patient-scan__step--active]="index <= currentStepIndex()">
                  @if (index < currentStepIndex()) {
                    <lucide-icon [img]="checkIcon" [size]="12" />
                  } @else {
                    {{ index + 1 }}
                  }
                </span>
                <small [class.patient-scan__label--active]="index <= currentStepIndex()">
                  {{ stepLabels[stepName] }}
                </small>
              </div>
              @if (index < steps.length - 1) {
                <i [class.patient-scan__line--active]="index < currentStepIndex()"></i>
              }
            </div>
          }
        </div>
      </header>

      <section class="patient-scan__content">
        @if (step() === 'capture') {
          <div>
            <article class="patient-scan__preview-wrap">
              <div class="patient-scan__preview-capture">
                <div></div><div></div><div></div><div></div><div></div>
                <lucide-icon [img]="cameraIcon" [size]="48" />
                <p>Placez votre ordonnance dans le cadre</p>
              </div>
            </article>

            <div class="patient-scan__capture-actions">
              <button type="button" (click)="capture()">
                <lucide-icon [img]="cameraIcon" [size]="18" />
                Prendre une photo
              </button>
              <button type="button" (click)="capture()">
                <lucide-icon [img]="uploadIcon" [size]="18" />
              </button>
            </div>

            <p class="patient-scan__privacy">
              <lucide-icon [img]="shieldIcon" [size]="14" />
              Les informations sensibles non n\u00e9cessaires sont masqu\u00e9es
            </p>
          </div>
        }

        @if (step() === 'adjust') {
          <div>
            <article class="patient-scan__preview-wrap">
              <div class="patient-scan__preview-adjust">
                <div class="patient-scan__paper">
                  <div>
                    <i></i><i></i><i></i>
                  </div>
                  <div>
                    <i></i><i></i>
                  </div>
                  <div>
                    <i></i><i></i>
                  </div>
                  <div>
                    <i></i><i></i>
                  </div>
                  <div>
                    <i></i><i></i>
                  </div>
                </div>
                <span></span><span></span><span></span><span></span>
              </div>
            </article>

            <div class="patient-scan__adjust-actions">
              <button type="button" (click)="step.set('capture')">
                <lucide-icon [img]="rotateIcon" [size]="18" />
              </button>
              <button type="button" (click)="adjustAndAnalyze()">
                <lucide-icon [img]="cropIcon" [size]="18" />
                Valider et analyser
              </button>
            </div>
          </div>
        }

        @if (step() === 'extract' && isProcessing()) {
          <div class="patient-scan__processing">
            <div><span></span></div>
            <h3>Analyse en cours...</h3>
            <p>Extraction des m\u00e9dicaments de votre ordonnance</p>
          </div>
        }

        @if (step() === 'validate') {
          <div>
            <article class="patient-scan__warning">
              <lucide-icon [img]="warningIcon" [size]="18" />
              <p>
                V\u00e9rifiez les m\u00e9dicaments d\u00e9tect\u00e9s avant de confirmer.
                L'OCR peut contenir des erreurs.
              </p>
            </article>

            <p class="patient-scan__label">M\u00e9dicaments d\u00e9tect\u00e9s</p>
            <div class="patient-scan__results">
              @for (result of visibleResults(); track result.id) {
                <article>
                  <span><lucide-icon [img]="pillIcon" [size]="18" /></span>
                  <div>
                    <p>{{ result.name }}</p>
                    @if (result.matched) {
                      <small>\u2713 Correspondance trouv\u00e9e</small>
                    }
                  </div>
                  <button type="button" (click)="removeResult(result.id)">
                    <lucide-icon [img]="closeIcon" [size]="16" />
                  </button>
                </article>
              }
            </div>

            <div class="patient-scan__manual-add">
              <input
                type="text"
                [value]="manualAdd()"
                placeholder="Ajouter un m\u00e9dicament..."
                (input)="onManualInput($event)"
                (keydown.enter)="addManual()"
              />
              <button type="button" (click)="addManual()">
                <lucide-icon [img]="plusIcon" [size]="18" />
              </button>
            </div>

            <button
              type="button"
              class="patient-scan__validate"
              [disabled]="visibleResults().length === 0"
              (click)="validate()"
            >
              Rechercher les pharmacies
              <lucide-icon [img]="chevronRightIcon" [size]="18" />
            </button>
          </div>
        }
      </section>
    </div>
  `,
  styles: [
    `
      .patient-scan {
        min-height: 100%;
        background: #f8fffe;
      }

      header {
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 16px 16px 12px;
      }

      .patient-scan__top {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 16px;
      }

      .patient-scan__top button {
        border: none;
        background: transparent;
        width: 36px;
        height: 36px;
        margin-left: -6px;
        color: #374151;
        border-radius: 12px;
        transition: background-color 0.2s ease;
      }

      .patient-scan__top h3 {
        margin: 0;
        color: #111827;
        font-size: 18px;
        font-weight: 500;
      }

      .patient-scan__steps {
        display: flex;
        align-items: center;
        gap: 2px;
      }

      .patient-scan__step-wrap {
        flex: 1;
        display: flex;
        align-items: center;
      }

      .patient-scan__step {
        display: flex;
        align-items: center;
        gap: 6px;
        flex: 1;
      }

      .patient-scan__step span {
        width: 24px;
        height: 24px;
        border-radius: 999px;
        background: #e5e7eb;
        color: #9ca3af;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
      }

      .patient-scan__step--active {
        background: #0ea5a4 !important;
        color: #ffffff !important;
      }

      .patient-scan__step small {
        display: none;
        color: #9ca3af;
        font-size: 11px;
      }

      .patient-scan__label--active {
        color: #0ea5a4 !important;
      }

      .patient-scan__line {
        width: 100%;
        height: 2px;
        background: #e5e7eb;
        border-radius: 999px;
      }

      .patient-scan__line--active {
        background: #0ea5a4 !important;
      }

      .patient-scan__content {
        padding: 20px 20px 0;
      }

      .patient-scan__preview-wrap {
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        overflow: hidden;
        margin-bottom: 16px;
        display: flex;
        justify-content: center;
      }

      .patient-scan__preview-capture,
      .patient-scan__preview-adjust {
        position: relative;
        width: 100%;
        aspect-ratio: 3 / 4;
        max-height: max(200px, calc(68vh - 80px));
        max-width: max(150px, calc((68vh - 80px) * 0.75));
      }

      .patient-scan__preview-capture {
        background: #111827;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }

      .patient-scan__preview-capture > div:first-child {
        position: absolute;
        inset: 2rem;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-radius: 1rem;
      }

      .patient-scan__preview-capture > div:nth-child(2),
      .patient-scan__preview-capture > div:nth-child(3),
      .patient-scan__preview-capture > div:nth-child(4),
      .patient-scan__preview-capture > div:nth-child(5) {
        position: absolute;
        width: 2rem;
        height: 2rem;
      }

      .patient-scan__preview-capture > div:nth-child(2) {
        top: 2.5rem;
        left: 2.5rem;
        border-top: 2px solid rgba(255, 255, 255, 0.6);
        border-left: 2px solid rgba(255, 255, 255, 0.6);
        border-radius: 0.5rem 0 0 0;
      }

      .patient-scan__preview-capture > div:nth-child(3) {
        top: 2.5rem;
        right: 2.5rem;
        border-top: 2px solid rgba(255, 255, 255, 0.6);
        border-right: 2px solid rgba(255, 255, 255, 0.6);
        border-radius: 0 0.5rem 0 0;
      }

      .patient-scan__preview-capture > div:nth-child(4) {
        bottom: 2.5rem;
        left: 2.5rem;
        border-bottom: 2px solid rgba(255, 255, 255, 0.6);
        border-left: 2px solid rgba(255, 255, 255, 0.6);
        border-radius: 0 0 0 0.5rem;
      }

      .patient-scan__preview-capture > div:nth-child(5) {
        bottom: 2.5rem;
        right: 2.5rem;
        border-bottom: 2px solid rgba(255, 255, 255, 0.6);
        border-right: 2px solid rgba(255, 255, 255, 0.6);
        border-radius: 0 0 0.5rem 0;
      }

      .patient-scan__preview-capture lucide-icon {
        color: rgba(255, 255, 255, 0.5);
      }

      .patient-scan__preview-capture p {
        margin: 10px 0 0;
        color: rgba(255, 255, 255, 0.6);
        text-align: center;
        font-size: 14px;
        padding: 0 24px;
      }

      .patient-scan__capture-actions {
        display: flex;
        gap: 12px;
      }

      .patient-scan__capture-actions button:first-child {
        flex: 1;
        border: none;
        border-radius: 12px;
        background: #0ea5a4;
        color: #ffffff;
        padding: 16px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background-color 0.2s ease;
      }

      .patient-scan__capture-actions button:last-child {
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        background: #ffffff;
        color: #374151;
        width: 52px;
        height: 52px;
        transition: background-color 0.2s ease;
      }

      .patient-scan__privacy {
        margin-top: 16px;
        color: #9ca3af;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 6px;
        justify-content: center;
      }

      .patient-scan__preview-adjust {
        background: #f3f4f6;
        padding: 24px;
      }

      .patient-scan__paper {
        width: 100%;
        height: 100%;
        border-radius: 12px;
        background: #ffffff;
        box-shadow: 0 10px 20px rgba(15, 23, 42, 0.15);
        padding: 14px;
        display: flex;
        flex-direction: column;
      }

      .patient-scan__paper > div:first-child {
        border-bottom: 1px solid #e5e7eb;
        padding-bottom: 10px;
        margin-bottom: 10px;
      }

      .patient-scan__paper > div i {
        display: block;
        border-radius: 999px;
        background: #e5e7eb;
      }

      .patient-scan__paper > div:first-child i:first-child {
        width: 8rem;
        height: 0.75rem;
        margin-bottom: 8px;
      }

      .patient-scan__paper > div:first-child i:nth-child(2) {
        width: 11rem;
        height: 0.5rem;
        margin-bottom: 4px;
      }

      .patient-scan__paper > div:first-child i:last-child {
        width: 9rem;
        height: 0.5rem;
      }

      .patient-scan__paper > div:nth-child(2),
      .patient-scan__paper > div:nth-child(3),
      .patient-scan__paper > div:nth-child(4) {
        margin-bottom: 10px;
      }

      .patient-scan__paper > div:nth-child(2) i:first-child,
      .patient-scan__paper > div:nth-child(3) i:first-child,
      .patient-scan__paper > div:nth-child(4) i:first-child {
        height: 0.625rem;
        background: rgba(14, 165, 164, 0.2);
        margin-bottom: 4px;
      }

      .patient-scan__paper > div:nth-child(2) i:first-child {
        width: 9rem;
      }

      .patient-scan__paper > div:nth-child(3) i:first-child {
        width: 11rem;
      }

      .patient-scan__paper > div:nth-child(4) i:first-child {
        width: 8rem;
      }

      .patient-scan__paper > div:nth-child(2) i:last-child,
      .patient-scan__paper > div:nth-child(3) i:last-child,
      .patient-scan__paper > div:nth-child(4) i:last-child {
        height: 0.5rem;
      }

      .patient-scan__paper > div:nth-child(2) i:last-child {
        width: 13rem;
      }

      .patient-scan__paper > div:nth-child(3) i:last-child {
        width: 12rem;
      }

      .patient-scan__paper > div:nth-child(4) i:last-child {
        width: 14rem;
      }

      .patient-scan__paper > div:last-child {
        margin-top: auto;
        border-top: 1px solid #e5e7eb;
        padding-top: 10px;
      }

      .patient-scan__paper > div:last-child i:first-child {
        width: 6rem;
        height: 0.5rem;
        margin-bottom: 4px;
      }

      .patient-scan__paper > div:last-child i:last-child {
        width: 8rem;
        height: 0.5rem;
      }

      .patient-scan__preview-adjust > span {
        position: absolute;
        width: 1.5rem;
        height: 1.5rem;
        border-color: #0ea5a4;
      }

      .patient-scan__preview-adjust > span:nth-child(2) {
        top: 1rem;
        left: 1rem;
        border-top: 3px solid;
        border-left: 3px solid;
        border-radius: 0.5rem 0 0 0;
      }

      .patient-scan__preview-adjust > span:nth-child(3) {
        top: 1rem;
        right: 1rem;
        border-top: 3px solid;
        border-right: 3px solid;
        border-radius: 0 0.5rem 0 0;
      }

      .patient-scan__preview-adjust > span:nth-child(4) {
        bottom: 1rem;
        left: 1rem;
        border-bottom: 3px solid;
        border-left: 3px solid;
        border-radius: 0 0 0 0.5rem;
      }

      .patient-scan__preview-adjust > span:nth-child(5) {
        bottom: 1rem;
        right: 1rem;
        border-bottom: 3px solid;
        border-right: 3px solid;
        border-radius: 0 0 0.5rem 0;
      }

      .patient-scan__adjust-actions {
        display: flex;
        gap: 12px;
      }

      .patient-scan__adjust-actions button:first-child {
        width: 50px;
        height: 50px;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        background: #ffffff;
        color: #374151;
        transition: background-color 0.2s ease;
      }

      .patient-scan__adjust-actions button:last-child {
        flex: 1;
        border: none;
        border-radius: 12px;
        background: #0ea5a4;
        color: #ffffff;
        padding: 14px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background-color 0.2s ease;
      }

      .patient-scan__processing {
        text-align: center;
        padding: 64px 0;
      }

      .patient-scan__processing > div {
        width: 80px;
        height: 80px;
        border-radius: 999px;
        margin: 0 auto 24px;
        background: #f0fdfa;
        display: grid;
        place-items: center;
      }

      .patient-scan__processing span {
        width: 40px;
        height: 40px;
        border: 3px solid #ccfbf1;
        border-top-color: #0ea5a4;
        border-radius: 999px;
        animation: spin 1s linear infinite;
      }

      .patient-scan__processing h3 {
        margin: 0 0 8px;
        color: #111827;
        font-size: 18px;
        font-weight: 500;
      }

      .patient-scan__processing p {
        margin: 0;
        color: #6b7280;
        font-size: 14px;
      }

      .patient-scan__warning {
        border-radius: 16px;
        background: #fef3c7;
        color: #92400e;
        padding: 14px;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        margin-bottom: 20px;
      }

      .patient-scan__warning lucide-icon {
        margin-top: 2px;
        flex-shrink: 0;
      }

      .patient-scan__warning p {
        margin: 0;
        font-size: 13px;
        line-height: 1.4;
      }

      .patient-scan__label {
        margin: 0 0 12px;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-scan__results {
        display: grid;
        gap: 8px;
      }

      .patient-scan__results article {
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        padding: 14px;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .patient-scan__results article > span {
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

      .patient-scan__results p {
        margin: 0;
        color: #111827;
        font-size: 14px;
      }

      .patient-scan__results small {
        color: #16a34a;
        font-size: 11px;
      }

      .patient-scan__results button {
        border: none;
        background: transparent;
        color: #9ca3af;
        margin-left: auto;
        width: 30px;
        height: 30px;
        border-radius: 8px;
        transition: color 0.2s ease, background-color 0.2s ease;
      }

      .patient-scan__manual-add {
        margin-top: 10px;
        margin-bottom: 24px;
        display: flex;
        gap: 8px;
      }

      .patient-scan__manual-add input {
        flex: 1;
        border: none;
        border-radius: 12px;
        background: #f3f4f6;
        color: #111827;
        font-size: 14px;
        padding: 12px 14px;
      }

      .patient-scan__manual-add button {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        border: 1px solid rgba(14, 165, 164, 0.2);
        background: #f0fdfa;
        color: #0ea5a4;
        transition: background-color 0.2s ease;
      }

      .patient-scan__validate {
        width: 100%;
        border: none;
        border-radius: 12px;
        background: #0ea5a4;
        color: #ffffff;
        padding: 16px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background-color 0.2s ease, opacity 0.2s ease;
      }

      .patient-scan__validate:disabled {
        opacity: 0.5;
      }

      button {
        cursor: pointer;
      }

      button:focus-visible,
      input:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      @media (min-width: 640px) {
        .patient-scan__step small {
          display: inline;
        }
      }

      @media (hover: hover) {
        .patient-scan__top button:hover,
        .patient-scan__capture-actions button:last-child:hover,
        .patient-scan__adjust-actions button:first-child:hover {
          background: #f3f4f6;
        }

        .patient-scan__capture-actions button:first-child:hover,
        .patient-scan__adjust-actions button:last-child:hover,
        .patient-scan__validate:hover {
          background: #0b8c8b;
        }

        .patient-scan__manual-add button:hover {
          background: #ccfbf1;
        }

        .patient-scan__results button:hover {
          color: #dc2626;
          background: #fee2e2;
        }
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientScanPageComponent implements OnDestroy {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  readonly facade = inject(PatientAppFacade);
  private extractTimeoutId: ReturnType<typeof setTimeout> | null = null;

  readonly step = signal<ScanStep>('capture');
  readonly isProcessing = signal(false);
  readonly ocrResults = signal<ReadonlyArray<ScanResult>>([...SIMULATED_OCR_RESULTS]);
  readonly removedIds = signal<ReadonlyArray<string>>([]);
  readonly manualAdd = signal('');

  readonly steps = SCAN_STEPS;
  readonly stepLabels = STEP_LABELS;
  readonly currentStepIndex = computed(() => this.steps.indexOf(this.step()));
  readonly visibleResults = computed(() =>
    this.ocrResults().filter((result) => !this.removedIds().includes(result.id))
  );

  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly cameraIcon = Camera;
  protected readonly uploadIcon = Upload;
  protected readonly shieldIcon = Shield;
  protected readonly checkIcon = Check;
  protected readonly rotateIcon = RotateCcw;
  protected readonly cropIcon = Crop;
  protected readonly warningIcon = AlertTriangle;
  protected readonly pillIcon = Pill;
  protected readonly closeIcon = X;
  protected readonly plusIcon = Plus;
  protected readonly chevronRightIcon = ChevronRight;

  goBack(): void {
    this.location.back();
  }

  capture(): void {
    this.step.set('adjust');
  }

  adjustAndAnalyze(): void {
    this.step.set('extract');
    this.isProcessing.set(true);

    // Keep extraction spinner visible for ~2s before step 4, matching Figma flow.
    if (this.extractTimeoutId) {
      clearTimeout(this.extractTimeoutId);
    }

    this.extractTimeoutId = setTimeout(() => {
      this.isProcessing.set(false);
      this.step.set('validate');
      this.extractTimeoutId = null;
    }, 2000);
  }

  removeResult(id: string): void {
    this.removedIds.update((current) => [...current, id]);
  }

  onManualInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.manualAdd.set(input.value);
  }

  addManual(): void {
    if (!this.manualAdd().trim()) {
      return;
    }

    const normalized = this.manualAdd().trim().toLowerCase();
    const found = this.facade.medications.find(
      (medication) =>
        medication.name.toLowerCase().includes(normalized) ||
        medication.dci.toLowerCase().includes(normalized)
    );

    if (found) {
      this.ocrResults.update((current) => [
        ...current,
        {
          id: `manual-${Date.now()}`,
          name: `${found.name} ${found.dosage}`,
          matched: true,
          medicationId: found.id
        }
      ]);
    }

    this.manualAdd.set('');
  }

  validate(): void {
    const medicationIds = this.visibleResults()
      .filter((result) => result.matched)
      .map((result) => result.medicationId);

    this.facade.setSelectedMedications(medicationIds);
    this.facade.setHasScannedOrdonnance(true);
    void this.router.navigateByUrl('/patient/search-results');
  }

  ngOnDestroy(): void {
    if (this.extractTimeoutId) {
      clearTimeout(this.extractTimeoutId);
      this.extractTimeoutId = null;
    }
  }
}
