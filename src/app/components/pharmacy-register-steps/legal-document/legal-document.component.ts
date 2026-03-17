import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-legal-document',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './legal-document.component.html',
  styleUrl: './legal-document.component.scss'
})
export class LegalDocumentComponent implements OnInit {

  @Output() formReady = new EventEmitter<FormGroup>();

  documentForm!: FormGroup;

  // ── CNOPT
  cnoptUploaded    = false;
  cnoptFileName    = '';
  isInvalidCnopt   = false;
  cnoptSizeError   = false;

  // ── Autorisation
  autorisationUploaded    = false;
  autorisationFileName    = '';
  isInvalidAutorisation   = false;
  autorisationSizeError   = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.documentForm = this.fb.group({
      cnopt:        [null, Validators.required],
      autorisation: [null, Validators.required]
    });

    this.formReady.emit(this.documentForm);
  }

  onFileSelected(event: Event, type: 'cnopt' | 'autorisation'): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file  = input.files[0];
    const maxSize = 5 * 1024 * 1024; // 5 Mo

    // reset erreurs
    if (type === 'cnopt') {
      this.cnoptSizeError = false;
      this.isInvalidCnopt = false;
    } else {
      this.autorisationSizeError = false;
      this.isInvalidAutorisation = false;
    }

    // validation taille
    if (file.size > maxSize) {
      if (type === 'cnopt') this.cnoptSizeError = true;
      else this.autorisationSizeError = true;
      return;
    }

    // validation format
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) return;

    // mise à jour état
    if (type === 'cnopt') {
      this.cnoptFileName    = file.name;
      this.cnoptUploaded    = true;
      this.documentForm.patchValue({ cnopt: file });
      this.documentForm.get('cnopt')?.markAsTouched();
    } else {
      this.autorisationFileName  = file.name;
      this.autorisationUploaded  = true;
      this.documentForm.patchValue({ autorisation: file });
      this.documentForm.get('autorisation')?.markAsTouched();
    }
  }

  markInvalid(): void {
    this.isInvalidCnopt        = !this.cnoptUploaded;
    this.isInvalidAutorisation = !this.autorisationUploaded;
  }
}