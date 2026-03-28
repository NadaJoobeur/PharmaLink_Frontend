import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CheckCircle2, FileText, LucideAngularModule, ShieldCheck, X } from 'lucide-angular';

import { PHARMACY_DOCUMENT_INFO } from '../../../../core/admin/constants/pharmacy-validation.constants';
import { PharmacyDocumentViewerState } from '../../../../core/admin/models/pharmacy-validation.model';
import { Pharmacy } from '../../../../core/admin/models/pharmacy.model';
import { FormatDatePipe } from '../../../../shared/pipes/format-date.pipe';

@Component({
  selector: 'app-pharmacy-document-viewer-modal',
  standalone: true,
  imports: [LucideAngularModule, FormatDatePipe],
  templateUrl: './pharmacy-document-viewer-modal.component.html',
  styleUrl: './pharmacy-document-viewer-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyDocumentViewerModalComponent {
  readonly fileIcon = FileText;
  readonly closeIcon = X;
  readonly checkIcon = CheckCircle2;
  readonly shieldIcon = ShieldCheck;

  readonly viewerState = input.required<PharmacyDocumentViewerState>();
  readonly pharmacy = input.required<Pharmacy>();
  readonly isAlreadyRead = input.required<boolean>();

  readonly close = output<void>();
  readonly checkedChange = output<boolean>();
  readonly confirmRead = output<void>();

  readonly docInfo = PHARMACY_DOCUMENT_INFO;

  get ministryLabel(): string {
    return this.viewerState().docType === 'cnopt'
      ? "Conseil National de l'Ordre des Pharmaciens"
      : 'Ministere de la Sante Publique';
  }

  get docNumberPrefix(): string {
    return this.viewerState().docType === 'cnopt' ? 'CNOPT' : 'AUT';
  }

  get simulatedText(): string {
    const pharmacy = this.pharmacy();
    const code = pharmacy.id.replace('ph', '').padStart(5, '0');

    if (this.viewerState().docType === 'cnopt') {
      return `Il est certifie que ${pharmacy.owner} est duement inscrit(e) au Conseil National de l'Ordre des Pharmaciens Tunisiens sous le numero IN-2024-${code}, en qualite de Pharmacien(ne) d'Officine, et est autorise(e) a exercer la profession conformement a la legislation en vigueur.`;
    }

    return `Le Ministere de la Sante Publique autorise l'ouverture et l'exploitation de la ${pharmacy.name}, sise au ${pharmacy.address}, ${pharmacy.city}, conformement aux dispositions de la loi n°96-40 du 3 juin 1996 relative aux etablissements sanitaires et aux textes pris pour son application.`;
  }

  get docReferenceSuffix(): string {
    return this.pharmacy().id.replace('ph', '').padStart(4, '0');
  }

  get registrationCode(): string {
    return this.pharmacy().id.toUpperCase();
  }

  onCheckedChange(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.checkedChange.emit(target?.checked ?? false);
  }
}
