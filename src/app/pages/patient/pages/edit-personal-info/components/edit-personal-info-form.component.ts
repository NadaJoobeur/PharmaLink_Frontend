import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import {
  Calendar,
  Contact,
  ChevronLeft,
  ChevronUp,
  Home,
  LucideAngularModule,
  Mail,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
  Save,
  User
} from 'lucide-angular';

import {
  EditPersonalInfoFormControls
} from '../edit-personal-info.model';
import { EditPersonalInfoFieldComponent } from './edit-personal-info-field.component';
import { EditPersonalInfoInputWrapperComponent } from './edit-personal-info-input-wrapper.component';
import { EditPersonalInfoSectionHeaderComponent } from './edit-personal-info-section-header.component';

@Component({
  selector: 'app-edit-personal-info-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    EditPersonalInfoSectionHeaderComponent,
    EditPersonalInfoFieldComponent,
    EditPersonalInfoInputWrapperComponent
  ],
  templateUrl: './edit-personal-info-form.component.html',
  styleUrl: './edit-personal-info-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditPersonalInfoFormComponent {
  @Input({ required: true }) form!: FormGroup<EditPersonalInfoFormControls>;
  @Input() isSaving = false;
  @Input() showProfileSuccessToast = false;
  @Input() tunisiaCityOptions: ReadonlyArray<string> = [];

  @Output() readonly saveClicked = new EventEmitter<void>();
  @Output() readonly cancelClicked = new EventEmitter<void>();
  @Output() readonly resetClicked = new EventEmitter<void>();

  private readonly cityAutocompleteOpenState = signal(false);
  private readonly cityQueryState = signal('');
  private readonly geolocationStatusState = signal<'idle' | 'loading' | 'success' | 'error'>('idle');
  private readonly geolocationMessageState = signal<string | null>(null);

  readonly filteredCityOptions = computed(() => {
    const normalizedQuery = this.normalizeCity(
      this.cityQueryState() || this.form.controls.city.value
    );

    const options = this.tunisiaCityOptions;
    if (!normalizedQuery) {
      return options.slice(0, 5);
    }

    return options
      .filter((city) => this.normalizeCity(city).includes(normalizedQuery))
      .slice(0, 5);
  });

  readonly showCitySuggestions = computed(
    () => this.cityAutocompleteOpenState() && this.filteredCityOptions().length > 0
  );
  readonly isCitySuggestionsOpen = this.cityAutocompleteOpenState.asReadonly();
  readonly geolocationStatus = this.geolocationStatusState.asReadonly();
  readonly geolocationMessage = this.geolocationMessageState.asReadonly();
  readonly isGeolocationLoading = computed(() => this.geolocationStatusState() === 'loading');

  readonly chevronLeftIcon = ChevronLeft;
  readonly chevronUpIcon = ChevronUp;
  readonly userIcon = User;
  readonly mailIcon = Mail;
  readonly phoneIcon = Phone;
  readonly calendarIcon = Calendar;
  readonly mapPinIcon = MapPin;
  readonly navigationIcon = Navigation;
  readonly saveIcon = Save;
  readonly resetIcon = RotateCcw;
  readonly contactIcon = Contact;
  readonly homeIcon = Home;

  openCitySuggestions(): void {
    this.cityQueryState.set(this.form.controls.city.value);
    this.cityAutocompleteOpenState.set(true);
  }

  closeCitySuggestions(): void {
    window.setTimeout(() => {
      this.cityAutocompleteOpenState.set(false);
    }, 120);
  }

  toggleCitySuggestions(): void {
    if (this.cityAutocompleteOpenState()) {
      this.cityAutocompleteOpenState.set(false);
      return;
    }

    this.openCitySuggestions();
  }

  onCityInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.cityQueryState.set(target.value);
    this.cityAutocompleteOpenState.set(true);
  }

  selectCity(city: string): void {
    this.form.controls.city.setValue(city);
    this.form.controls.city.markAsDirty();
    this.form.controls.city.markAsTouched();
    this.cityQueryState.set(city);
    this.cityAutocompleteOpenState.set(false);
  }

  detectCurrentLocation(): void {
    if (!navigator.geolocation) {
      this.geolocationStatusState.set('error');
      this.geolocationMessageState.set('La géolocalisation est indisponible sur ce navigateur.');
      return;
    }

    this.geolocationStatusState.set('loading');
    this.geolocationMessageState.set('Détection de votre position en cours...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        const fallbackAddress = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
        let resolvedAddress = fallbackAddress;
        let resolvedStreetNumber = '';
        let resolvedCity = '';
        let resolvedPostalCode = '';

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`
          );

          if (response.ok) {
            const data = (await response.json()) as {
              display_name?: string;
              address?: {
                road?: string;
                house_number?: string;
                city?: string;
                town?: string;
                village?: string;
                municipality?: string;
                postcode?: string;
              };
            };

            resolvedAddress = data.display_name ?? fallbackAddress;

            const streetParts = [data.address?.house_number, data.address?.road].filter(Boolean);
            const streetAddress = streetParts.join(' ').trim();
            resolvedStreetNumber = (data.address?.house_number ?? '').trim();
            if (streetAddress.length) {
              resolvedAddress = (data.address?.road ?? '').trim() || streetAddress;
            }

            const detectedCity =
              data.address?.city ??
              data.address?.town ??
              data.address?.village ??
              data.address?.municipality ??
              '';

            resolvedCity = this.matchTunisiaCity(detectedCity);
            resolvedPostalCode = (data.address?.postcode ?? '').replace(/\D/g, '').slice(0, 4);
          }
        } catch {
          // Keep fallback coordinates when reverse geocoding fails.
        }

        this.form.controls.streetNumber.setValue(resolvedStreetNumber);
        this.form.controls.streetNumber.markAsTouched();
        this.form.controls.streetNumber.markAsDirty();

        this.form.controls.address.setValue(resolvedAddress);
        this.form.controls.address.markAsTouched();
        this.form.controls.address.markAsDirty();

        if (resolvedCity) {
          this.form.controls.city.setValue(resolvedCity);
          this.form.controls.city.markAsTouched();
          this.form.controls.city.markAsDirty();
          this.cityQueryState.set(resolvedCity);
        }

        if (resolvedPostalCode) {
          this.form.controls.postalCode.setValue(resolvedPostalCode);
          this.form.controls.postalCode.markAsTouched();
          this.form.controls.postalCode.markAsDirty();
        }

        this.geolocationStatusState.set('success');
        this.geolocationMessageState.set(
          'Localisation détectée. Les champs adresse ont été mis à jour automatiquement.'
        );
      },
      (error) => {
        this.geolocationStatusState.set('error');

        if (error.code === error.PERMISSION_DENIED) {
          this.geolocationMessageState.set(
            'Accès refusé. Autorisez la localisation dans votre navigateur puis réessayez.'
          );
          return;
        }

        if (error.code === error.TIMEOUT) {
          this.geolocationMessageState.set(
            'Délai dépassé. Vérifiez votre connexion GPS et réessayez.'
          );
          return;
        }

        this.geolocationMessageState.set('Impossible de détecter votre localisation pour le moment.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  private matchTunisiaCity(rawCity: string): string {
    const normalizedRawCity = this.normalizeCity(rawCity);
    if (!normalizedRawCity.length) {
      return '';
    }

    const exactMatch = this.tunisiaCityOptions.find(
      (city) => this.normalizeCity(city) === normalizedRawCity
    );

    if (exactMatch) {
      return exactMatch;
    }

    const partialMatch = this.tunisiaCityOptions.find((city) => {
      const normalizedCity = this.normalizeCity(city);
      return (
        normalizedCity.includes(normalizedRawCity) ||
        normalizedRawCity.includes(normalizedCity)
      );
    });

    return partialMatch ?? '';
  }

  private normalizeCity(value: string | null | undefined): string {
    return (value ?? '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }
}


