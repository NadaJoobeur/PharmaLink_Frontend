import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { PharmacyLegalDocumentFieldsComponent } from '../../pharmacy-legal-document-fields/pharmacy-legal-document-fields.component';

@Component({
  selector: 'app-legal-document',
  standalone: true,
  imports: [PharmacyLegalDocumentFieldsComponent],
  templateUrl: './legal-document.component.html',
  styleUrl: './legal-document.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
// Conserve l entree publique du step documents pour le wizard register.
export class LegalDocumentComponent {
  @Output() formReady = new EventEmitter<FormGroup>();
}
