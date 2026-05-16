import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  NgZone,
  OnInit,
  Output,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { startWith } from 'rxjs';

export interface GpsCoords {
  lat: number;
  lng: number;
}

@Component({
  selector: 'app-pharmacy-gps',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pharmacy-gps.component.html',
  styleUrl: './pharmacy-gps.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyGpsComponent implements OnInit {
  @Input() form: FormGroup | null = null;
  @Input() showTitle = true;
  @Input() showNote = true;

  @Output() formReady = new EventEmitter<FormGroup>();

  gpsForm!: FormGroup;

  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly zone = inject(NgZone);

  locationGranted = false;
  locationLoading = false;
  locationError = '';
  locationCoords: GpsCoords | null = null;

  constructor(private readonly fb: FormBuilder) {}

  ngOnInit(): void {
    this.gpsForm =
      this.form ??
      this.fb.group({
        latitude: [null, Validators.required],
        longitude: [null, Validators.required],
      });

    this.formReady.emit(this.gpsForm);

    this.gpsForm.valueChanges
      .pipe(
        startWith(this.gpsForm.getRawValue()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((value) => {
        const latitude = value.latitude;
        const longitude = value.longitude;

        if (latitude !== null && longitude !== null) {
          this.locationGranted = true;
          this.locationLoading = false;
          this.locationError = '';
          this.locationCoords = {
            lat: latitude,
            lng: longitude,
          };
          this.cdr.markForCheck();
          return;
        }

        this.locationGranted = false;
        this.locationLoading = false;
        this.locationError = '';
        this.locationCoords = null;
        this.cdr.markForCheck();
      });
  }

  protected requestLocation(): void {
    if (!navigator.geolocation) {
      this.locationError =
        "La geolocalisation n'est pas supportee par votre navigateur.";
      this.cdr.markForCheck();
      return;
    }

    this.locationLoading = true;
    this.locationError = '';
    this.cdr.markForCheck();

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.zone.run(() => {
          this.locationCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };

          this.locationGranted = true;
          this.locationLoading = false;
          this.locationError = '';

          this.gpsForm.patchValue({
            latitude: this.locationCoords.lat,
            longitude: this.locationCoords.lng,
          });

          this.cdr.markForCheck();
        });
      },
      (error) => {
        this.zone.run(() => {
          this.locationGranted = false;
          this.locationLoading = false;

          if (error.code === error.PERMISSION_DENIED) {
            this.locationError =
              "Accès GPS refusé. Autorisez la localisation dans votre navigateur.";
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            this.locationError =
              'Position indisponible. Vérifiez votre GPS ou votre connexion.';
          } else if (error.code === error.TIMEOUT) {
            this.locationError =
              "La détection a expiré. Veuillez réessayer.";
          } else {
            this.locationError =
              "Impossible d'obtenir votre position. Veuillez réessayer.";
          }

          this.cdr.markForCheck();
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }
}
