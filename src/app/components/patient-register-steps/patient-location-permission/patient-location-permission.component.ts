import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

export interface PatientLocationFormModel {
  latitude: FormControl<number | null>;
  longitude: FormControl<number | null>;
}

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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientLocationPermissionComponent implements OnInit {
  readonly formReady = output<FormGroup<PatientLocationFormModel>>();
  readonly stateChange = output<PatientLocationState>();
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  locationForm!: FormGroup<PatientLocationFormModel>;

  locationGranted = false;
  locationLoading = false;
  locationError = '';
  locationCoords: { lat: number; lng: number } | null = null;

  ngOnInit(): void {
    this.locationForm = this.fb.group<PatientLocationFormModel>({
      latitude: this.fb.control<number | null>(null, { validators: [Validators.required] }),
      longitude: this.fb.control<number | null>(null, { validators: [Validators.required] }),
    });

    this.formReady.emit(this.locationForm);
    this.emitState();

    this.locationForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (value.latitude !== null || value.longitude !== null) {
          return;
        }

        this.locationGranted = false;
        this.locationLoading = false;
        this.locationError = '';
        this.locationCoords = null;
        this.emitState();
      });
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
