import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  NgZone,
  OnInit,
  Output,
  inject,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-pharmacy-location',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './pharmacy-location.component.html',
  styleUrl: './pharmacy-location.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyLocationComponent implements OnInit {
  @Input() form: FormGroup | null = null;
  @Input() showTitle = true;

  @Output() formReady = new EventEmitter<FormGroup>();

  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly zone = inject(NgZone);

  locationForm!: FormGroup;

  locationGranted = false;
  locationLoading = false;
  locationError = '';

  // Initialise le formulaire unifié.
  ngOnInit(): void {
    this.locationForm =
      this.form ??
      this.fb.group({
        numeroBatiment: [
          '',
          [Validators.required, Validators.pattern(/^[0-9]+$/)],
        ],
        rue: [
          '',
          [
            Validators.required,
            Validators.minLength(3),
            Validators.pattern(/^[a-zA-Z0-9\u00C0-\u017F\s''\-,.]+$/),
          ],
        ],
        ville: [
          '',
          [
            Validators.required,
            Validators.minLength(2),
            Validators.pattern(/^[a-zA-Z\u00C0-\u017F\s''\-]+$/),
          ],
        ],
        codePostal: [
          '',
          [Validators.required, Validators.pattern(/^[0-9]{4}$/)],
        ],
        pays: [
          '',
          [
            Validators.required,
            Validators.minLength(2),
            Validators.pattern(/^[a-zA-Z\u00C0-\u017F\s''\-]+$/),
          ],
        ],
        latitude: [null, Validators.required],
        longitude: [null, Validators.required],
      });

    this.syncLocationState();
    this.formReady.emit(this.locationForm);
  }

  // Demande la position GPS de la pharmacie.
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
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        let rue = '';
        let ville = '';
        let codePostal = '';
        let pays = 'Tunisie';

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`
          );

          if (response.ok) {
            const data = (await response.json()) as {
              address?: {
                road?: string;
                pedestrian?: string;
                suburb?: string;
                city?: string;
                town?: string;
                village?: string;
                municipality?: string;
                postcode?: string;
                country?: string;
              };
            };

            rue = (
              data.address?.road ??
              data.address?.pedestrian ??
              data.address?.suburb ??
              ''
            ).trim();

            ville = (
              data.address?.city ??
              data.address?.town ??
              data.address?.village ??
              data.address?.municipality ??
              ''
            ).trim();

            codePostal = (data.address?.postcode ?? '')
              .replace(/\D/g, '')
              .slice(0, 4);

            pays = (data.address?.country ?? 'Tunisie').trim() || 'Tunisie';
          }
        } catch {
          // Laisse l'utilisateur completer si le reverse geocoding echoue.
        }

        this.zone.run(() => {
          this.locationForm.patchValue({
            latitude,
            longitude,
            rue,
            ville,
            codePostal,
            pays,
          });

          this.locationForm.get('rue')?.markAsTouched();
          this.locationForm.get('ville')?.markAsTouched();
          this.locationForm.get('codePostal')?.markAsTouched();
          this.locationForm.get('pays')?.markAsTouched();

          this.syncLocationState();
          this.locationLoading = false;
          this.locationError = '';
          this.cdr.markForCheck();
        });
      },
      (error) => {
        this.zone.run(() => {
          this.locationGranted = false;
          this.locationLoading = false;

          if (error.code === error.PERMISSION_DENIED) {
            this.locationError =
              "Acces GPS refuse. Autorisez la localisation dans votre navigateur.";
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            this.locationError =
              'Position indisponible. Verifiez votre GPS ou votre connexion.';
          } else if (error.code === error.TIMEOUT) {
            this.locationError = 'La detection a expire. Veuillez reessayer.';
          } else {
            this.locationError =
              "Impossible d'obtenir votre position. Veuillez reessayer.";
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

  // Vérifie si un champ est invalide.
  protected isFieldInvalid(field: string): boolean {
    const control = this.locationForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  // Retourne le message d'erreur du champ.
  protected getFieldError(field: string): string {
    const errors = this.locationForm.get(field)?.errors;
    if (!errors) return '';

    if (errors['required']) return 'Ce champ est obligatoire';
    if (errors['minlength']) {
      return `Minimum ${errors['minlength'].requiredLength} caracteres`;
    }

    if (errors['pattern']) {
      if (field === 'numeroBatiment') {
        return 'Le numero doit contenir uniquement des chiffres';
      }
      if (field === 'rue') {
        return 'La rue peut contenir lettres, chiffres et tirets';
      }
      if (field === 'ville') {
        return 'La ville doit contenir uniquement des lettres';
      }
      if (field === 'codePostal') {
        return 'Code postal invalide (4 chiffres requis)';
      }
      if (field === 'pays') {
        return 'Le pays doit contenir uniquement des lettres';
      }
    }

    return 'Champ invalide';
  }

  // Nettoie le code postal.
  protected onPostalCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/\D/g, '').slice(0, 4);

    if (sanitized !== input.value) {
      input.value = sanitized;
    }

    this.locationForm.get('codePostal')?.setValue(sanitized);
  }

  // Met à jour l'état GPS affiché.
  private syncLocationState(): void {
    const latitude = this.locationForm.get('latitude')?.value;
    const longitude = this.locationForm.get('longitude')?.value;

    this.locationGranted = latitude !== null && longitude !== null;
  }
}
