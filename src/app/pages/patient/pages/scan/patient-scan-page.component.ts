import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  ChevronRight,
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
  adjust: 'Confirmation',
  extract: 'Extraction',
  validate: 'Validation'
};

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
  private readonly selectedFileState = signal<File | null>(null);
  private readonly selectedFilePreviewUrlState = signal<string | null>(null);
  private readonly scannedOrdonnanceIdState = signal<string | null>(null);
  private readonly scannedOrdonnanceImageUrlState = signal<string | null>(null);

  readonly step = signal<ScanStep>('capture');
  readonly isProcessing = signal(false);
  readonly extractError = signal<string | null>(null);
  readonly ocrResults = signal<ReadonlyArray<ScanResult>>([]);
  readonly removedIds = signal<ReadonlyArray<string>>([]);
  readonly manualAdd = signal('');

  readonly steps = SCAN_STEPS;
  readonly stepLabels = STEP_LABELS;
  readonly currentStepIndex = computed(() => this.steps.indexOf(this.step()));
  readonly visibleResults = computed(() =>
    this.ocrResults().filter((result) => !this.removedIds().includes(result.id))
  );
  readonly selectedFilePreviewUrl = computed(() => this.selectedFilePreviewUrlState());

  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly cameraIcon = Camera;
  protected readonly uploadIcon = Upload;
  protected readonly shieldIcon = Shield;
  protected readonly checkIcon = Check;
  protected readonly rotateIcon = RotateCcw;
  protected readonly warningIcon = AlertTriangle;
  protected readonly pillIcon = Pill;
  protected readonly closeIcon = X;
  protected readonly plusIcon = Plus;
  protected readonly chevronRightIcon = ChevronRight;

  goBack(): void {
    this.location.back();
  }

  openFilePicker(input: HTMLInputElement): void {
    input.value = '';
    input.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0);

    if (!file) {
      return;
    }

    this.revokeSelectedFilePreviewUrl();
    this.selectedFileState.set(file);
    this.selectedFilePreviewUrlState.set(URL.createObjectURL(file));
    this.removedIds.set([]);
    this.ocrResults.set([]);
    this.manualAdd.set('');
    this.extractError.set(null);
    this.scannedOrdonnanceIdState.set(null);
    this.scannedOrdonnanceImageUrlState.set(null);
    this.step.set('adjust');
  }

  async confirmAndAnalyze(): Promise<void> {
    const selectedFile = this.selectedFileState();
    if (!selectedFile) {
      return;
    }

    this.extractError.set(null);
    this.step.set('extract');
    this.isProcessing.set(true);

    if (this.extractTimeoutId) {
      clearTimeout(this.extractTimeoutId);
      this.extractTimeoutId = null;
    }

    try {
      const scanResult = await firstValueFrom(this.facade.extractOrdonnanceFromFile(selectedFile));

      if (!scanResult) {
        throw new Error("Impossible d'analyser l'ordonnance pour le moment.");
      }

      this.ocrResults.set(scanResult.results);
      this.scannedOrdonnanceIdState.set(scanResult.ordonnanceId);
      this.scannedOrdonnanceImageUrlState.set(scanResult.ordonnanceImageUrl);
      this.step.set('validate');
    } catch (error) {
      this.ocrResults.set([]);
      this.scannedOrdonnanceIdState.set(null);
      this.scannedOrdonnanceImageUrlState.set(null);
      this.extractError.set(
        error instanceof Error && error.message.trim()
          ? error.message
          : "Impossible d'analyser l'ordonnance pour le moment. Veuillez reessayer."
      );
      this.step.set('adjust');
    } finally {
      this.isProcessing.set(false);
    }
  }

  removeResult(id: string): void {
    this.removedIds.update((current) => [...current, id]);
  }

  restartScan(): void {
    this.selectedFileState.set(null);
    this.revokeSelectedFilePreviewUrl();
    this.removedIds.set([]);
    this.ocrResults.set([]);
    this.manualAdd.set('');
    this.extractError.set(null);
    this.scannedOrdonnanceIdState.set(null);
    this.scannedOrdonnanceImageUrlState.set(null);
    this.step.set('capture');
  }

  onManualInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.manualAdd.set(input.value);
  }

  addManual(): void {
    const rawValue = this.manualAdd().trim();

    if (!rawValue) {
      return;
    }

    const normalized = rawValue.toLowerCase();
    const found = this.facade.medications.find(
      (medication) =>
        medication.name.toLowerCase().includes(normalized) ||
        medication.dci.toLowerCase().includes(normalized)
    );

    this.ocrResults.update((current) => [
      ...current,
      {
        id: `manual-${Date.now()}`,
        name: rawValue,
        matched: Boolean(found),
        medicationId: found ? found.id : ''
      }
    ]);

    this.manualAdd.set('');
  }

  validate(): void {
    const medicationLabels = this.visibleResults()
      .map((result) => result.name.trim())
      .filter((value) => value.length > 0);

    if (medicationLabels.length === 0) {
      return;
    }

    this.facade.setSelectedMedications([]);
    this.facade.setSelectedScanMedicationLabels(medicationLabels);
    this.facade.setSearchQuery(medicationLabels.join(', '));
    this.facade.setHasScannedOrdonnance(
      Boolean(this.scannedOrdonnanceImageUrlState()),
      this.scannedOrdonnanceImageUrlState(),
      this.scannedOrdonnanceIdState()
    );
    void this.router.navigateByUrl('/patient/search-results');
  }

  ngOnDestroy(): void {
    if (this.extractTimeoutId) {
      clearTimeout(this.extractTimeoutId);
      this.extractTimeoutId = null;
    }

    this.revokeSelectedFilePreviewUrl();
  }

  private revokeSelectedFilePreviewUrl(): void {
    const previewUrl = this.selectedFilePreviewUrlState();

    if (!previewUrl) {
      return;
    }

    // Libere l'URL objet pour eviter une fuite memoire.
    URL.revokeObjectURL(previewUrl);
    this.selectedFilePreviewUrlState.set(null);
  }
}
