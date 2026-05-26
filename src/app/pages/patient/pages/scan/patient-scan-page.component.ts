import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  inject,
  signal
} from '@angular/core';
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
export class PatientScanPageComponent implements AfterViewInit, OnDestroy {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  readonly facade = inject(PatientAppFacade);
  private extractTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private activeCameraStream: MediaStream | null = null;
  private readonly selectedFileState = signal<File | null>(null);
  private readonly selectedFilePreviewUrlState = signal<string | null>(null);
  private readonly scannedOrdonnanceIdState = signal<string | null>(null);
  private readonly scannedOrdonnanceImageUrlState = signal<string | null>(null);

  @ViewChild('cameraPreview') private cameraPreviewRef?: ElementRef<HTMLVideoElement>;

  readonly step = signal<ScanStep>('capture');
  readonly isProcessing = signal(false);
  readonly isCameraActive = signal(false);
  readonly isCameraLoading = signal(false);
  readonly cameraError = signal<string | null>(null);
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

  ngAfterViewInit(): void {
    this.queueAutoStartCamera();
  }

  async onTakePhotoClick(): Promise<void> {
    if (this.isCameraLoading()) {
      return;
    }

    if (this.isCameraActive()) {
      await this.capturePhoto();
      return;
    }

    await this.startCameraPreview();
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

    this.applySelectedFile(file);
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
    this.stopCameraStream();
    this.selectedFileState.set(null);
    this.revokeSelectedFilePreviewUrl();
    this.removedIds.set([]);
    this.ocrResults.set([]);
    this.manualAdd.set('');
    this.cameraError.set(null);
    this.extractError.set(null);
    this.scannedOrdonnanceIdState.set(null);
    this.scannedOrdonnanceImageUrlState.set(null);
    this.step.set('capture');
    this.queueAutoStartCamera();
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

    this.stopCameraStream();
    this.revokeSelectedFilePreviewUrl();
  }

  private async startCameraPreview(): Promise<void> {
    if (this.isCameraLoading() || this.isCameraActive()) {
      return;
    }

    this.cameraError.set(null);
    this.extractError.set(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      this.cameraError.set(
        "La camera n'est pas prise en charge par ce navigateur. Importez une image a la place."
      );
      return;
    }

    this.isCameraLoading.set(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: 'environment' }
        }
      });

      const videoElement = this.cameraPreviewRef?.nativeElement;

      if (!videoElement) {
        this.stopTracks(stream);
        throw new Error("Impossible d'initialiser l'aperçu camera.");
      }

      this.stopCameraStream();
      this.activeCameraStream = stream;
      videoElement.srcObject = stream;
      videoElement.setAttribute('playsinline', 'true');
      await videoElement.play();
      this.isCameraActive.set(true);
    } catch (error) {
      this.stopCameraStream();
      this.cameraError.set(this.resolveCameraErrorMessage(error));
    } finally {
      this.isCameraLoading.set(false);
    }
  }

  private queueAutoStartCamera(): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.setTimeout(() => {
      if (this.step() !== 'capture' || this.isCameraActive() || this.isCameraLoading()) {
        return;
      }

      void this.startCameraPreview();
    });
  }

  private async capturePhoto(): Promise<void> {
    const videoElement = this.cameraPreviewRef?.nativeElement;

    if (!videoElement || !this.activeCameraStream) {
      this.cameraError.set("La camera n'est pas encore prete. Veuillez reessayer.");
      return;
    }

    this.cameraError.set(null);

    try {
      await this.waitForVideoMetadata(videoElement);

      const capturedFile = await this.createCapturedFile(videoElement);

      if (!capturedFile) {
        throw new Error("Impossible de capturer la photo de l'ordonnance.");
      }

      this.stopCameraStream();
      this.applySelectedFile(capturedFile);
    } catch (error) {
      this.cameraError.set(
        error instanceof Error && error.message.trim()
          ? error.message
          : "Impossible de capturer la photo de l'ordonnance."
      );
    }
  }

  private applySelectedFile(file: File): void {
    this.stopCameraStream();
    this.revokeSelectedFilePreviewUrl();
    this.selectedFileState.set(file);
    this.selectedFilePreviewUrlState.set(URL.createObjectURL(file));
    this.removedIds.set([]);
    this.ocrResults.set([]);
    this.manualAdd.set('');
    this.cameraError.set(null);
    this.extractError.set(null);
    this.scannedOrdonnanceIdState.set(null);
    this.scannedOrdonnanceImageUrlState.set(null);
    this.step.set('adjust');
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

  private stopCameraStream(): void {
    if (this.activeCameraStream) {
      this.stopTracks(this.activeCameraStream);
      this.activeCameraStream = null;
    }

    const videoElement = this.cameraPreviewRef?.nativeElement;

    if (videoElement) {
      videoElement.pause();
      videoElement.srcObject = null;
    }

    this.isCameraActive.set(false);
    this.isCameraLoading.set(false);
  }

  private stopTracks(stream: MediaStream): void {
    stream.getTracks().forEach((track) => track.stop());
  }

  private async waitForVideoMetadata(videoElement: HTMLVideoElement): Promise<void> {
    if (videoElement.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && videoElement.videoWidth > 0) {
      return;
    }

    await new Promise<void>((resolve, reject) => {
      const handleLoadedMetadata = () => {
        cleanup();
        resolve();
      };
      const handleError = () => {
        cleanup();
        reject(new Error("Le flux camera n'a pas pu etre charge."));
      };
      const cleanup = () => {
        videoElement.removeEventListener('loadedmetadata', handleLoadedMetadata);
        videoElement.removeEventListener('error', handleError);
      };

      videoElement.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true });
      videoElement.addEventListener('error', handleError, { once: true });
    });
  }

  private async createCapturedFile(videoElement: HTMLVideoElement): Promise<File | null> {
    const canvas = document.createElement('canvas');
    const targetAspectRatio = 3 / 4;
    const sourceWidth = videoElement.videoWidth;
    const sourceHeight = videoElement.videoHeight;

    if (sourceWidth <= 0 || sourceHeight <= 0) {
      return null;
    }

    let cropWidth = sourceWidth;
    let cropHeight = sourceHeight;
    let cropX = 0;
    let cropY = 0;
    const sourceAspectRatio = sourceWidth / sourceHeight;

    if (sourceAspectRatio > targetAspectRatio) {
      cropWidth = sourceHeight * targetAspectRatio;
      cropX = (sourceWidth - cropWidth) / 2;
    } else {
      cropHeight = sourceWidth / targetAspectRatio;
      cropY = (sourceHeight - cropHeight) / 2;
    }

    canvas.width = Math.round(cropWidth);
    canvas.height = Math.round(cropHeight);

    const context = canvas.getContext('2d');

    if (!context) {
      return null;
    }

    context.drawImage(
      videoElement,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.92)
    );

    if (!blob) {
      return null;
    }

    return new File([blob], `ordonnance-camera-${Date.now()}.jpg`, {
      type: 'image/jpeg'
    });
  }

  private resolveCameraErrorMessage(error: unknown): string {
    if (error instanceof DOMException) {
      switch (error.name) {
        case 'NotAllowedError':
        case 'PermissionDeniedError':
          return "L'acces a la camera a ete refuse. Autorisez-la dans votre navigateur puis reessayez.";
        case 'NotFoundError':
        case 'DevicesNotFoundError':
          return "Aucune camera n'a ete detectee sur cet appareil.";
        case 'NotReadableError':
        case 'TrackStartError':
          return "La camera est deja utilisee par une autre application. Fermez-la puis reessayez.";
        case 'OverconstrainedError':
          return "Impossible d'utiliser la camera arriere. Reessayez avec une autre camera.";
        default:
          break;
      }
    }

    if (error instanceof Error && error.message.trim()) {
      return error.message;
    }

    return "Impossible d'acceder a la camera pour le moment.";
  }
}
