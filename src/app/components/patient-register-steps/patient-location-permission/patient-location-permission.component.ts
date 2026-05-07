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
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

export interface PatientLocationFormModel {
  buildingNumber: FormControl<string>;
  street: FormControl<string>;
  city: FormControl<string>;
  postalCode: FormControl<string>;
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
  imports: [CommonModule, ReactiveFormsModule],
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

  // Initialise le formulaire de localisation.
  ngOnInit(): void {
    this.locationForm = this.fb.group<PatientLocationFormModel>({
      buildingNumber: this.fb.control('', { nonNullable: true }),
      street: this.fb.control('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      city: this.fb.control('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      postalCode: this.fb.control('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/^\d{4}$/)],
      }),
      latitude: this.fb.control<number | null>(null, {
        validators: [Validators.required],
      }),
      longitude: this.fb.control<number | null>(null, {
        validators: [Validators.required],
      }),
    });

    this.formReady.emit(this.locationForm);
    this.emitState();

    // Réinitialise l’état si la position disparaît.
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

  // Vérifie si un champ est invalide.
  isFieldInvalid(controlName: keyof PatientLocationFormModel): boolean {
    const control = this.locationForm.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  // Retourne le message d’erreur du champ.
  getFieldError(controlName: keyof PatientLocationFormModel): string {
    const control = this.locationForm.controls[controlName];

    if (control.hasError('required')) {
      switch (controlName) {
        case 'street':
          return 'La rue est obligatoire.';
        case 'city':
          return 'La ville est obligatoire.';
        case 'postalCode':
          return 'Le code postal est obligatoire.';
        case 'latitude':
        case 'longitude':
          return 'La localisation est obligatoire.';
        default:
          return 'Ce champ est obligatoire.';
      }
    }

    if (controlName === 'postalCode' && control.hasError('pattern')) {
      return 'Le code postal doit contenir 4 chiffres.';
    }

    return 'Valeur invalide.';
  }

  // Nettoie le code postal.
  onPostalCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/\D/g, '').slice(0, 4);

    if (sanitized !== input.value) {
      input.value = sanitized;
    }

    this.locationForm.controls.postalCode.setValue(sanitized);
  }

  // Demande la position du patient.
  async requestLocation(): Promise<void> {
    this.locationLoading = true;
    this.locationError = '';

    if (!navigator.geolocation) {
      this.locationLoading = false;
      this.locationError = "La géolocalisation n'est pas supportée par votre navigateur.";
      this.emitState();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        this.locationCoords = { lat: latitude, lng: longitude };

        this.locationForm.patchValue({
          latitude,
          longitude,
        });

        await this.fillAddressFromCoordinates(latitude, longitude);

        this.locationGranted = true;
        this.locationLoading = false;
        this.emitState();
      },
      (error) => {
        this.locationLoading = false;
        this.locationGranted = false;
        this.locationError = this.readLocationError(error);
        this.emitState();
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  // Remplit l’adresse depuis les coordonnées.
  private async fillAddressFromCoordinates(
    latitude: number,
    longitude: number
  ): Promise<void> {
    let buildingNumber = '';
    let street = '';
    let city = '';
    let postalCode = '';

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`
      );

      if (response.ok) {
        const data = (await response.json()) as {
          address?: {
            house_number?: string;
            road?: string;
            pedestrian?: string;
            suburb?: string;
            city?: string;
            town?: string;
            village?: string;
            municipality?: string;
            postcode?: string;
          };
        };

        buildingNumber = (data.address?.house_number ?? '').trim();
        street = (
          data.address?.road ??
          data.address?.pedestrian ??
          data.address?.suburb ??
          ''
        ).trim();
        city = (
          data.address?.city ??
          data.address?.town ??
          data.address?.village ??
          data.address?.municipality ??
          ''
        ).trim();
        postalCode = (data.address?.postcode ?? '').replace(/\D/g, '').slice(0, 4);
      }
    } catch {
      // Laisse la saisie manuelle en secours.
    }

    this.locationForm.patchValue({
      buildingNumber,
      street,
      city,
      postalCode,
    });
  }

  // Convertit l’erreur GPS en message.
  private readLocationError(error: GeolocationPositionError): string {
    if (error.code === error.PERMISSION_DENIED) {
      return "Impossible d'accéder à votre localisation. Veuillez autoriser l'accès dans votre navigateur.";
    }

    if (error.code === error.TIMEOUT) {
      return 'Le délai de détection a expiré. Veuillez réessayer.';
    }

    return 'Impossible de détecter votre localisation pour le moment.';
  }

  // Émet l’état courant au parent.
  private emitState(): void {
    this.stateChange.emit({
      locationGranted: this.locationGranted,
      locationLoading: this.locationLoading,
      locationCoords: this.locationCoords,
    });
  }
}
