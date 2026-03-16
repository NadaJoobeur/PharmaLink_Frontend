import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-pharmacy-location',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './pharmacy-location.component.html',
  styleUrl: './pharmacy-location.component.scss'
})
export class PharmacyLocationComponent implements OnInit {

  @Output() formReady = new EventEmitter<FormGroup>();

  locationForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.locationForm = this.fb.group({
      numeroBatiment: ['', [Validators.required]],
      rue:            ['', [Validators.required, Validators.minLength(3)]],
      ville:          ['', [Validators.required, Validators.minLength(2)]],
      codePostal:     ['', [Validators.required, Validators.pattern(/^[0-9]{4}$/)]],
      pays:           ['', [Validators.required, Validators.minLength(2)]]
    });

    this.formReady.emit(this.locationForm);
  }

  isFieldInvalid(field: string): boolean {
    const control = this.locationForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getFieldError(field: string): string {
    const control = this.locationForm.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required'])  return 'Ce champ est obligatoire';
    if (control.errors['minlength']) return `Minimum ${control.errors['minlength'].requiredLength} caractères`;
    if (control.errors['pattern']) {
      if (field === 'codePostal') return 'Code postal invalide, ex: 20000';
    }

    return 'Champ invalide';
  }
}