import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CheckCircle2, FileText, LucideAngularModule, X } from 'lucide-angular';

import { PHARMACY_DOCUMENT_INFO } from '../../../../../core/admin/constants/pharmacy-validation.constants';
import { PharmacyDocumentViewerState } from '../../../../../core/admin/models/pharmacy-validation.model';
import { Pharmacy } from '../../../../../core/admin/models/pharmacy.model';

@Component({
  selector: 'app-pharmacy-document-viewer-modal',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './pharmacy-document-viewer-modal.component.html',
  styleUrl: './pharmacy-document-viewer-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyDocumentViewerModalComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly fileIcon = FileText;
  readonly closeIcon = X;
  readonly checkIcon = CheckCircle2;

  readonly viewerState = input.required<PharmacyDocumentViewerState>();
  readonly pharmacy = input.required<Pharmacy>();
  readonly isAlreadyRead = input.required<boolean>();
  readonly documentUrl = input<string | null>(null);
  readonly documentLoading = input.required<boolean>();
  readonly documentError = input<string | null>(null);

  readonly close = output<void>();
  readonly checkedChange = output<boolean>();
  readonly confirmRead = output<void>();

  readonly docInfo = PHARMACY_DOCUMENT_INFO;

  readonly safeDocumentUrl = computed<SafeResourceUrl | null>(() => {
    const url = this.documentUrl();
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });

  onCheckedChange(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.checkedChange.emit(target?.checked ?? false);
  }
}