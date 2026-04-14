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

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { ScanResult, ScanStep } from '../../../../../core/patient/models/scan.model';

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
  templateUrl: './patient-scan-page.component.html',
  styleUrl: './patient-scan-page.component.scss',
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
