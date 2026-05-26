import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  inject,
  signal,
  viewChild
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

const SCAN_STEPS: ReadonlyArray<ScanStep> = ['capture', 'crop', 'confirm', 'extract', 'validate'];

const STEP_LABELS: Readonly<Record<ScanStep, string>> = {
  capture: 'Capturer',
  crop: 'Cadrage',
  confirm: 'Confirmation',
  extract: 'Extraction',
  validate: 'Validation'
};

type CropInteractionMode = 'move' | 'nw' | 'ne' | 'sw' | 'se';
type CropDetectionState = 'idle' | 'detecting' | 'detected' | 'fallback';

interface CropRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface CropInteractionSession {
  readonly pointerId: number;
  readonly mode: CropInteractionMode;
  readonly startClientX: number;
  readonly startClientY: number;
  readonly initialRect: CropRect;
  readonly imageBounds: DOMRect;
}

const DEFAULT_CROP_RECT: CropRect = {
  x: 0.08,
  y: 0.06,
  width: 0.84,
  height: 0.88
};

const MIN_CROP_WIDTH = 0.24;
const MIN_CROP_HEIGHT = 0.24;
const DETECTION_SAMPLE_LIMIT = 420;
const DETECTION_DIFF_THRESHOLD = 28;
const DETECTION_ROW_RATIO = 0.12;
const DETECTION_COL_RATIO = 0.12;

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
  private readonly cropStageRef = viewChild<ElementRef<HTMLDivElement>>('cropStage');
  private readonly cropImageRef = viewChild<ElementRef<HTMLImageElement>>('cropImage');
  readonly facade = inject(PatientAppFacade);
  private extractTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private activeCameraStream: MediaStream | null = null;
  private readonly selectedFileState = signal<File | null>(null);
  private readonly croppedFileState = signal<File | null>(null);
  private readonly selectedFilePreviewUrlState = signal<string | null>(null);
  private readonly finalPreviewUrlState = signal<string | null>(null);
  private readonly scannedOrdonnanceIdState = signal<string | null>(null);
  private readonly scannedOrdonnanceImageUrlState = signal<string | null>(null);
  private activeCropSession: CropInteractionSession | null = null;
  private cropDetectionRequestId = 0;

  @ViewChild('cameraPreview') private cameraPreviewRef?: ElementRef<HTMLVideoElement>;

  readonly step = signal<ScanStep>('capture');
  readonly isProcessing = signal(false);
  readonly isCameraActive = signal(false);
  readonly isCameraLoading = signal(false);
  readonly isDetectingCrop = signal(false);
  readonly cameraError = signal<string | null>(null);
  readonly extractError = signal<string | null>(null);
  readonly ocrResults = signal<ReadonlyArray<ScanResult>>([]);
  readonly removedIds = signal<ReadonlyArray<string>>([]);
  readonly manualAdd = signal('');
  readonly cropRect = signal<CropRect | null>(null);
  readonly detectedCropRect = signal<CropRect | null>(null);
  readonly hasManualCropAdjustments = signal(false);
  readonly cropDetectionState = signal<CropDetectionState>('idle');

  readonly steps = SCAN_STEPS;
  readonly stepLabels = STEP_LABELS;
  readonly currentStepIndex = computed(() => this.steps.indexOf(this.step()));
  readonly visibleResults = computed(() =>
    this.ocrResults().filter((result) => !this.removedIds().includes(result.id))
  );
  readonly selectedFilePreviewUrl = computed(() => this.selectedFilePreviewUrlState());
  readonly finalPreviewUrl = computed(() => this.finalPreviewUrlState());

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
    const selectedFile = this.croppedFileState() ?? (await this.buildCroppedFile());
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
      this.step.set('confirm');
    } finally {
      this.isProcessing.set(false);
    }
  }

  async continueToConfirmation(): Promise<void> {
    const finalFile = await this.buildCroppedFile();

    if (!finalFile) {
      return;
    }

    this.extractError.set(null);
    this.croppedFileState.set(finalFile);
    this.revokeFinalPreviewUrl();
    this.finalPreviewUrlState.set(URL.createObjectURL(finalFile));
    this.step.set('confirm');
  }

  resetCrop(): void {
    const nextRect = this.detectedCropRect() ?? this.createDefaultCropRect();

    this.cropRect.set(this.cloneCropRect(nextRect));
    this.hasManualCropAdjustments.set(false);
    this.croppedFileState.set(null);
    this.revokeFinalPreviewUrl();
  }

  returnToCrop(): void {
    this.extractError.set(null);
    this.step.set('crop');
  }

  onCropPointerStart(event: PointerEvent, mode: CropInteractionMode): void {
    const cropRect = this.cropRect();
    const imageElement = this.cropImageRef()?.nativeElement;
    const stageElement = this.cropStageRef()?.nativeElement;

    if (!cropRect || !imageElement || !stageElement) {
      return;
    }

    const imageBounds = imageElement.getBoundingClientRect();

    if (imageBounds.width === 0 || imageBounds.height === 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    stageElement.setPointerCapture(event.pointerId);
    this.activeCropSession = {
      pointerId: event.pointerId,
      mode,
      startClientX: event.clientX,
      startClientY: event.clientY,
      initialRect: this.cloneCropRect(cropRect),
      imageBounds
    };

    if (!this.hasManualCropAdjustments()) {
      this.hasManualCropAdjustments.set(true);
    }
  }

  onCropPointerMove(event: PointerEvent): void {
    const session = this.activeCropSession;

    if (!session || session.pointerId !== event.pointerId) {
      return;
    }

    event.preventDefault();

    const deltaX = (event.clientX - session.startClientX) / session.imageBounds.width;
    const deltaY = (event.clientY - session.startClientY) / session.imageBounds.height;
    const nextRect = this.resolveCropRectFromInteraction(session, deltaX, deltaY);

    this.cropRect.set(nextRect);
    this.croppedFileState.set(null);
    this.revokeFinalPreviewUrl();
  }

  onCropPointerEnd(event: PointerEvent): void {
    if (!this.activeCropSession || this.activeCropSession.pointerId !== event.pointerId) {
      return;
    }

    const stageElement = this.cropStageRef()?.nativeElement;

    if (stageElement?.hasPointerCapture(event.pointerId)) {
      stageElement.releasePointerCapture(event.pointerId);
    }

    this.activeCropSession = null;
  }

  removeResult(id: string): void {
    this.removedIds.update((current) => [...current, id]);
  }

  restartScan(): void {
    this.cropDetectionRequestId += 1;
    this.activeCropSession = null;
    this.stopCameraStream();
    this.selectedFileState.set(null);
    this.croppedFileState.set(null);
    this.revokeSelectedFilePreviewUrl();
    this.revokeFinalPreviewUrl();
    this.removedIds.set([]);
    this.ocrResults.set([]);
    this.manualAdd.set('');
    this.cameraError.set(null);
    this.extractError.set(null);
    this.scannedOrdonnanceIdState.set(null);
    this.scannedOrdonnanceImageUrlState.set(null);
    this.isDetectingCrop.set(false);
    this.cropRect.set(null);
    this.detectedCropRect.set(null);
    this.hasManualCropAdjustments.set(false);
    this.cropDetectionState.set('idle');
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
    this.revokeFinalPreviewUrl();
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
        throw new Error("Impossible d'initialiser l'apercu camera.");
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
    this.revokeFinalPreviewUrl();
    this.selectedFileState.set(file);
    this.croppedFileState.set(null);
    this.selectedFilePreviewUrlState.set(URL.createObjectURL(file));
    this.removedIds.set([]);
    this.ocrResults.set([]);
    this.manualAdd.set('');
    this.cameraError.set(null);
    this.extractError.set(null);
    this.scannedOrdonnanceIdState.set(null);
    this.scannedOrdonnanceImageUrlState.set(null);
    this.cropRect.set(this.createDefaultCropRect());
    this.detectedCropRect.set(null);
    this.hasManualCropAdjustments.set(false);
    this.cropDetectionState.set('detecting');
    this.step.set('crop');
    void this.detectCropRectFromFile(file);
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

  private revokeFinalPreviewUrl(): void {
    const previewUrl = this.finalPreviewUrlState();

    if (!previewUrl) {
      return;
    }

    URL.revokeObjectURL(previewUrl);
    this.finalPreviewUrlState.set(null);
  }

  private async detectCropRectFromFile(file: File): Promise<void> {
    const requestId = ++this.cropDetectionRequestId;

    this.isDetectingCrop.set(true);
    this.cropDetectionState.set('detecting');

    try {
      const image = await this.loadImageFromFile(file);

      if (requestId !== this.cropDetectionRequestId || this.selectedFileState() !== file) {
        return;
      }

      const detectedRect = this.estimateCropRect(image);

      if (detectedRect) {
        this.detectedCropRect.set(detectedRect);
        this.cropDetectionState.set('detected');

        if (!this.hasManualCropAdjustments()) {
          this.cropRect.set(this.cloneCropRect(detectedRect));
        }
      } else {
        this.detectedCropRect.set(null);
        this.cropDetectionState.set('fallback');

        if (!this.hasManualCropAdjustments()) {
          this.cropRect.set(this.createDefaultCropRect());
        }
      }
    } catch {
      if (requestId !== this.cropDetectionRequestId) {
        return;
      }

      this.detectedCropRect.set(null);
      this.cropDetectionState.set('fallback');

      if (!this.hasManualCropAdjustments()) {
        this.cropRect.set(this.createDefaultCropRect());
      }
    } finally {
      if (requestId === this.cropDetectionRequestId) {
        this.isDetectingCrop.set(false);
      }
    }
  }

  private async buildCroppedFile(): Promise<File | null> {
    const selectedFile = this.selectedFileState();
    const cropRect = this.cropRect();

    if (!selectedFile) {
      return null;
    }

    if (!cropRect) {
      return selectedFile;
    }

    const image = await this.loadImageFromFile(selectedFile);
    const sourceWidth = image.naturalWidth || image.width;
    const sourceHeight = image.naturalHeight || image.height;
    const cropX = Math.round(this.clamp(cropRect.x, 0, 1) * sourceWidth);
    const cropY = Math.round(this.clamp(cropRect.y, 0, 1) * sourceHeight);
    const cropWidth = Math.max(1, Math.round(this.clamp(cropRect.width, 0, 1) * sourceWidth));
    const cropHeight = Math.max(1, Math.round(this.clamp(cropRect.height, 0, 1) * sourceHeight));
    const canvas = document.createElement('canvas');

    canvas.width = cropWidth;
    canvas.height = cropHeight;

    const context = canvas.getContext('2d');

    if (!context) {
      return selectedFile;
    }

    context.drawImage(image, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);

    const fileType = selectedFile.type || 'image/jpeg';
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, fileType, 0.92);
    });

    if (!blob) {
      return selectedFile;
    }

    const extension = this.resolveFileExtension(blob.type || fileType);

    return new File([blob], `${this.stripFileExtension(selectedFile.name)}-cropped.${extension}`, {
      type: blob.type || fileType,
      lastModified: Date.now()
    });
  }

  private async loadImageFromFile(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();

      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(image);
      };

      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Impossible de charger l'image."));
      };

      image.src = objectUrl;
    });
  }

  private estimateCropRect(image: HTMLImageElement): CropRect | null {
    const naturalWidth = image.naturalWidth || image.width;
    const naturalHeight = image.naturalHeight || image.height;

    if (!naturalWidth || !naturalHeight) {
      return null;
    }

    const scale = Math.min(1, DETECTION_SAMPLE_LIMIT / Math.max(naturalWidth, naturalHeight));
    const sampleWidth = Math.max(48, Math.round(naturalWidth * scale));
    const sampleHeight = Math.max(48, Math.round(naturalHeight * scale));
    const canvas = document.createElement('canvas');

    canvas.width = sampleWidth;
    canvas.height = sampleHeight;

    const context = canvas.getContext('2d', { willReadFrequently: true });

    if (!context) {
      return null;
    }

    context.drawImage(image, 0, 0, sampleWidth, sampleHeight);

    const imageData = context.getImageData(0, 0, sampleWidth, sampleHeight);
    const pixels = imageData.data;
    const cornerSize = Math.max(8, Math.round(Math.min(sampleWidth, sampleHeight) * 0.08));
    const background = this.estimateBackgroundColor(pixels, sampleWidth, sampleHeight, cornerSize);
    const rowThreshold = Math.max(8, Math.round(sampleWidth * DETECTION_ROW_RATIO));
    const colThreshold = Math.max(8, Math.round(sampleHeight * DETECTION_COL_RATIO));
    const top = this.findEdgeIndex(
      sampleHeight,
      (rowIndex) => this.countDifferentPixelsInRow(pixels, sampleWidth, rowIndex, background),
      rowThreshold
    );
    const bottom = this.findEdgeIndex(
      sampleHeight,
      (rowIndex) => this.countDifferentPixelsInRow(pixels, sampleWidth, sampleHeight - 1 - rowIndex, background),
      rowThreshold
    );
    const left = this.findEdgeIndex(
      sampleWidth,
      (columnIndex) => this.countDifferentPixelsInColumn(pixels, sampleWidth, sampleHeight, columnIndex, background),
      colThreshold
    );
    const right = this.findEdgeIndex(
      sampleWidth,
      (columnIndex) =>
        this.countDifferentPixelsInColumn(
          pixels,
          sampleWidth,
          sampleHeight,
          sampleWidth - 1 - columnIndex,
          background
        ),
      colThreshold
    );

    if (top == null || bottom == null || left == null || right == null) {
      return null;
    }

    const detectedTop = top;
    const detectedBottom = sampleHeight - 1 - bottom;
    const detectedLeft = left;
    const detectedRight = sampleWidth - 1 - right;
    const detectedWidth = detectedRight - detectedLeft;
    const detectedHeight = detectedBottom - detectedTop;

    if (
      detectedWidth <= sampleWidth * 0.35 ||
      detectedHeight <= sampleHeight * 0.35 ||
      detectedWidth >= sampleWidth * 0.98 ||
      detectedHeight >= sampleHeight * 0.98
    ) {
      return null;
    }

    const horizontalPadding = Math.max(0, Math.round(sampleWidth * 0.01));
    const verticalPadding = Math.max(0, Math.round(sampleHeight * 0.01));
    const normalizedRect: CropRect = {
      x: this.clamp((detectedLeft - horizontalPadding) / sampleWidth, 0, 1),
      y: this.clamp((detectedTop - verticalPadding) / sampleHeight, 0, 1),
      width: this.clamp((detectedWidth + horizontalPadding * 2) / sampleWidth, MIN_CROP_WIDTH, 1),
      height: this.clamp((detectedHeight + verticalPadding * 2) / sampleHeight, MIN_CROP_HEIGHT, 1)
    };

    return this.normalizeCropRect(normalizedRect);
  }

  private estimateBackgroundColor(
    pixels: Uint8ClampedArray,
    width: number,
    height: number,
    cornerSize: number
  ): [number, number, number] {
    let red = 0;
    let green = 0;
    let blue = 0;
    let sampleCount = 0;
    const blocks = [
      { startX: 0, startY: 0 },
      { startX: width - cornerSize, startY: 0 },
      { startX: 0, startY: height - cornerSize },
      { startX: width - cornerSize, startY: height - cornerSize }
    ];

    for (const block of blocks) {
      for (let y = block.startY; y < block.startY + cornerSize; y += 1) {
        for (let x = block.startX; x < block.startX + cornerSize; x += 1) {
          const pixelIndex = (y * width + x) * 4;

          red += pixels[pixelIndex];
          green += pixels[pixelIndex + 1];
          blue += pixels[pixelIndex + 2];
          sampleCount += 1;
        }
      }
    }

    if (sampleCount === 0) {
      return [255, 255, 255];
    }

    return [
      Math.round(red / sampleCount),
      Math.round(green / sampleCount),
      Math.round(blue / sampleCount)
    ];
  }

  private findEdgeIndex(
    length: number,
    countPixels: (index: number) => number,
    threshold: number
  ): number | null {
    for (let index = 0; index < length; index += 1) {
      if (countPixels(index) >= threshold) {
        return index;
      }
    }

    return null;
  }

  private countDifferentPixelsInRow(
    pixels: Uint8ClampedArray,
    width: number,
    rowIndex: number,
    background: [number, number, number]
  ): number {
    let count = 0;

    for (let x = 0; x < width; x += 1) {
      const pixelIndex = (rowIndex * width + x) * 4;

      if (this.isPixelDifferentFromBackground(pixels, pixelIndex, background)) {
        count += 1;
      }
    }

    return count;
  }

  private countDifferentPixelsInColumn(
    pixels: Uint8ClampedArray,
    width: number,
    height: number,
    columnIndex: number,
    background: [number, number, number]
  ): number {
    let count = 0;

    for (let y = 0; y < height; y += 1) {
      const pixelIndex = (y * width + columnIndex) * 4;

      if (this.isPixelDifferentFromBackground(pixels, pixelIndex, background)) {
        count += 1;
      }
    }

    return count;
  }

  private isPixelDifferentFromBackground(
    pixels: Uint8ClampedArray,
    pixelIndex: number,
    background: [number, number, number]
  ): boolean {
    const redDiff = Math.abs(pixels[pixelIndex] - background[0]);
    const greenDiff = Math.abs(pixels[pixelIndex + 1] - background[1]);
    const blueDiff = Math.abs(pixels[pixelIndex + 2] - background[2]);

    return redDiff + greenDiff + blueDiff >= DETECTION_DIFF_THRESHOLD;
  }

  private resolveCropRectFromInteraction(
    session: CropInteractionSession,
    deltaX: number,
    deltaY: number
  ): CropRect {
    const initialRect = session.initialRect;

    if (session.mode === 'move') {
      return {
        x: this.clamp(initialRect.x + deltaX, 0, 1 - initialRect.width),
        y: this.clamp(initialRect.y + deltaY, 0, 1 - initialRect.height),
        width: initialRect.width,
        height: initialRect.height
      };
    }

    const right = initialRect.x + initialRect.width;
    const bottom = initialRect.y + initialRect.height;
    let nextLeft = initialRect.x;
    let nextTop = initialRect.y;
    let nextRight = right;
    let nextBottom = bottom;

    if (session.mode === 'nw' || session.mode === 'sw') {
      nextLeft = this.clamp(initialRect.x + deltaX, 0, right - MIN_CROP_WIDTH);
    }

    if (session.mode === 'ne' || session.mode === 'se') {
      nextRight = this.clamp(right + deltaX, initialRect.x + MIN_CROP_WIDTH, 1);
    }

    if (session.mode === 'nw' || session.mode === 'ne') {
      nextTop = this.clamp(initialRect.y + deltaY, 0, bottom - MIN_CROP_HEIGHT);
    }

    if (session.mode === 'sw' || session.mode === 'se') {
      nextBottom = this.clamp(bottom + deltaY, initialRect.y + MIN_CROP_HEIGHT, 1);
    }

    return this.normalizeCropRect({
      x: nextLeft,
      y: nextTop,
      width: nextRight - nextLeft,
      height: nextBottom - nextTop
    });
  }

  private normalizeCropRect(rect: CropRect): CropRect {
    const width = this.clamp(rect.width, MIN_CROP_WIDTH, 1);
    const height = this.clamp(rect.height, MIN_CROP_HEIGHT, 1);
    const x = this.clamp(rect.x, 0, 1 - width);
    const y = this.clamp(rect.y, 0, 1 - height);

    return { x, y, width, height };
  }

  private createDefaultCropRect(): CropRect {
    return this.cloneCropRect(DEFAULT_CROP_RECT);
  }

  private cloneCropRect(rect: CropRect): CropRect {
    return {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height
    };
  }

  private resolveFileExtension(fileType: string): string {
    switch (fileType) {
      case 'image/png':
        return 'png';
      case 'image/webp':
        return 'webp';
      default:
        return 'jpg';
    }
  }

  private stripFileExtension(fileName: string): string {
    const extensionIndex = fileName.lastIndexOf('.');

    if (extensionIndex <= 0) {
      return fileName;
    }

    return fileName.slice(0, extensionIndex);
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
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
