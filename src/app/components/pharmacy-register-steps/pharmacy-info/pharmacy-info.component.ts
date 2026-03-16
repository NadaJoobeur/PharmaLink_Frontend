import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-pharmacy-info',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './pharmacy-info.component.html',
  styleUrl: './pharmacy-info.component.scss'
})
export class PharmacyInfoComponent implements OnInit {

  @Output() formReady = new EventEmitter<FormGroup>();

  pharmacyForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.pharmacyForm = this.fb.group({
      pharmacyName:  ['', [Validators.required, Validators.minLength(3)]],
      pharmacyPhone: ['', [Validators.required, Validators.pattern((/^[0-9]{8}$/))]],
      openingHours:  ['', [Validators.required, Validators.pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]\s*-\s*([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)]]
    });

    this.formReady.emit(this.pharmacyForm);
  }

  isFieldInvalid(field: string): boolean {
    const control = this.pharmacyForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getFieldError(field: string): string {
    const control = this.pharmacyForm.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required'])  return 'Ce champ est obligatoire';
    if (control.errors['minlength']) return `Minimum ${control.errors['minlength'].requiredLength} caractères`;
    if (control.errors['pattern']) {
      if (field === 'pharmacyPhone') return 'Numéro de téléphone invalide';
      if (field === 'openingHours')  return 'Format invalide, ex: 08:00 - 22:00';
    }

    return 'Champ invalide';
  }
}