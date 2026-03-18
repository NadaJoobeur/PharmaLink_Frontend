import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

export interface PatientLocationState {
  locationGranted: boolean;
  locationLoading: boolean;
  locationCoords: { lat: number; lng: number } | null;
}

@Component({
  selector: 'app-patient-location-permission',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './patient-location-permission.component.html',
  styleUrl: './patient-location-permission.component.scss',
})
export class PatientLocationPermissionComponent implements OnInit {
  @Output() formReady = new EventEmitter<FormGroup>();
  @Output() stateChange = new EventEmitter<PatientLocationState>();

  locationForm!: FormGroup;

  locationGranted = false;
  locationLoading = false;
  locationError = '';
  locationCoords: { lat: number; lng: number } | null = null;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.locationForm = this.fb.group({
      latitude: [null, [Validators.required]],
      longitude: [null, [Validators.required]],
    });

    this.formReady.emit(this.locationForm);
    this.emitState();
  }

  requestLocation(): void {
    this.locationLoading = true;
    this.locationError = '';

    if (!navigator.geolocation) {
      this.locationLoading = false;
      this.locationError = "La géolocalisation n'est pas supportée par votre navigateur.";
      this.emitState();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.locationCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        this.locationGranted = true;
        this.locationLoading = false;
        this.locationForm.patchValue({
          latitude: this.locationCoords.lat,
          longitude: this.locationCoords.lng,
        });
        this.emitState();
      },
      () => {
        this.locationLoading = false;
        this.locationGranted = false;
        this.locationError =
          "Impossible d'accéder à votre localisation. Veuillez autoriser l'accès dans les paramètres de votre navigateur.";
        this.emitState();
      }
    );
  }

  private emitState(): void {
    this.stateChange.emit({
      locationGranted: this.locationGranted,
      locationLoading: this.locationLoading,
      locationCoords: this.locationCoords,
    });
  }
}
