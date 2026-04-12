import { Component, DestroyRef, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

export interface GpsCoords {
  lat: number;
  lng: number;
}

@Component({
  selector: 'app-pharmacy-gps',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pharmacy-gps.component.html',
  styleUrl: './pharmacy-gps.component.scss'
})
export class PharmacyGpsComponent implements OnInit {

  @Output() formReady = new EventEmitter<FormGroup>();

  gpsForm!: FormGroup;

  private readonly destroyRef = inject(DestroyRef);

  locationGranted  = false;
  locationLoading  = false;
  locationError    = '';
  locationCoords: GpsCoords | null = null;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.gpsForm = this.fb.group({
      latitude:  [null, Validators.required],
      longitude: [null, Validators.required]
    });

    this.formReady.emit(this.gpsForm);

    this.gpsForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (value.latitude !== null || value.longitude !== null) {
          return;
        }

        this.locationGranted = false;
        this.locationLoading = false;
        this.locationError = '';
        this.locationCoords = null;
      });
  }

  requestLocation(): void {
    if (!navigator.geolocation) {
      this.locationError = "La géolocalisation n'est pas supportée par votre navigateur.";
      return;
    }

    this.locationLoading = true;
    this.locationError   = '';

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.locationCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        this.locationGranted = true;
        this.locationLoading = false;

        // mise à jour du FormGroup
        this.gpsForm.patchValue({
          latitude:  this.locationCoords.lat,
          longitude: this.locationCoords.lng
        });
      },
      (error) => {
        this.locationGranted = false;
        this.locationLoading = false;
        this.locationError   = "Impossible d'obtenir votre position. Veuillez autoriser l'accès GPS.";
      }
    );
  }
}