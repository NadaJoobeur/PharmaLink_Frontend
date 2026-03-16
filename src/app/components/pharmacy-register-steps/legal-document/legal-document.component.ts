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
  documentUploaded = false;
  documentName     = '';
  isInvalid        = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.documentForm = this.fb.group({
      document: [null, Validators.required]
    });

    this.formReady.emit(this.documentForm);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input.files[0];

    // validation taille 5 Mo max
    if (file.size > 5 * 1024 * 1024) {
      this.isInvalid = true;
      return;
    }

    this.documentName     = file.name;
    this.documentUploaded = true;
    this.isInvalid        = false;

    this.documentForm.patchValue({ document: file });
    this.documentForm.get('document')?.markAsTouched();
  }

  // appelé par le parent via handleNext() pour déclencher l'erreur visuellement
  markInvalid(): void {
    this.isInvalid = !this.documentUploaded;
  }
}