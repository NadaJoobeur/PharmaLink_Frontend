import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, map, startWith } from 'rxjs';

import { ReadonlyBannerComponent } from '../../../components/pharmacy-components/pharmacy-settings-components/readonly-banner/readonly-banner.component';
import { SettingsSectionCardComponent } from '../../../components/pharmacy-components/pharmacy-settings-components/settings-section-card/settings-section-card.component';
import { ActionSuccessBannerComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/action-success-banner/action-success-banner.component';
import { PharmacySettingsFacade } from './pharmacy-settings.facade';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';
import { PharmacyProfileCommand } from '../../../../core/pharmacy/profile/models/pharmacy-profile.model';

// Valide que l'heure de fermeture est apres l'heure d'ouverture.
function timeRangeValidator(group: AbstractControl): ValidationErrors | null {
  const open = group.get('openingTime')?.value as string | null;
  const close = group.get('closingTime')?.value as string | null;

  if (!open || !close) {
    return null;
  }

  const toMinutes = (value: string): number => {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  };

  return toMinutes(close) > toMinutes(open) ? null : { invalidRange: true };
}

type PharmacySettingsForm = {
  name: FormControl<string>;
  phone: FormControl<string>;
  buildingNumber: FormControl<string>;
  street: FormControl<string>;
  city: FormControl<string>;
  postalCode: FormControl<string>;
  pays: FormControl<string>;
  openingTime: FormControl<string>;
  closingTime: FormControl<string>;
};

type PharmacySettingsFormValue = {
  name: string;
  phone: string;
  buildingNumber: string;
  street: string;
  city: string;
  postalCode: string;
  pays: string;
  openingTime: string;
  closingTime: string;
};

@Component({
  selector: 'app-pharmacy-settings',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    SettingsSectionCardComponent,
    ReadonlyBannerComponent,
    ActionSuccessBannerComponent,
  ],
  templateUrl: './pharmacy-settings.component.html',
  styleUrl: './pharmacy-settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [PharmacySettingsFacade],
})
// Affiche et met a jour les informations de la pharmacie.
export class PharmacySettingsComponent {
  readonly facade = inject(PharmacySettingsFacade);
  private readonly titleService = inject(PageTitleService);

  readonly form = new FormGroup<PharmacySettingsForm>(
    {
      name: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      phone: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      buildingNumber: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      street: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      city: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      postalCode: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern('^[0-9]+$')],
      }),
      pays: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      openingTime: new FormControl('08:00', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      closingTime: new FormControl('22:00', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: timeRangeValidator }
  );

  private readonly initialFormValue: PharmacySettingsFormValue =
    this.form.getRawValue();

  private readonly formValue = toSignal(
    this.form.valueChanges.pipe(
      startWith(this.initialFormValue),
      debounceTime(0),
      map(() => this.form.getRawValue())
    ),
    {
      initialValue: this.initialFormValue,
    }
  );

  readonly fullAddressPreview = computed(() => {
    const value = this.formValue() ?? this.initialFormValue;

    const line1 = [value.buildingNumber, value.street]
      .filter((item) => item.trim().length > 0)
      .join(', ');

    const line2 = [value.postalCode, value.city]
      .filter((item) => item.trim().length > 0)
      .join(' ');

    return [line1, line2, value.pays]
      .filter((item) => item.trim().length > 0)
      .join(', ');
  });

  constructor() {
    this.facade.load();

    effect(() => {
      const settings = this.facade.settings();

      if (!settings) {
        return;
      }

      const timeRange = this.parseOpeningHours(settings.openingHours);

      this.form.reset({
        name: settings.name,
        phone: settings.phone,
        buildingNumber: settings.buildingNumber,
        street: settings.street,
        city: settings.city,
        postalCode: settings.postalCode,
        pays: settings.pays,
        openingTime: timeRange.openingTime,
        closingTime: timeRange.closingTime,
      });

      this.form.markAsPristine();
      this.form.markAsUntouched();
    });

    effect(() => {
      if (this.facade.isReadOnly()) {
        this.form.disable({ emitEvent: false });
        return;
      }

      this.form.enable({ emitEvent: false });
    });
  }

  // Soumet le formulaire de mise a jour.
  onSubmit(): void {
    if (
      this.facade.isReadOnly() ||
      this.form.invalid ||
      this.isTimeRangeInvalid()
    ) {
      this.form.markAllAsTouched();
      return;
    }

    this.facade.save(this.toCommand());
  }

  // Vide tous les champs du formulaire.
  resetForm(): void {
    this.form.reset({
      name: '',
      phone: '',
      buildingNumber: '',
      street: '',
      city: '',
      postalCode: '',
      pays: '',
      openingTime: '',
      closingTime: '',
    });

    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.facade.dismissSuccess();
  }

  // Indique si un champ doit afficher son erreur.
  protected hasError(controlName: keyof PharmacySettingsForm): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  // Indique si la plage horaire saisie est invalide.
  protected isTimeRangeInvalid(): boolean {
    return !!(
      this.form.errors?.['invalidRange'] &&
      this.form.controls.openingTime.touched &&
      this.form.controls.closingTime.touched
    );
  }

  // Convertit le formulaire vers la commande attendue par le core.
  private toCommand(): PharmacyProfileCommand {
    const value = this.form.getRawValue();
    const settings = this.facade.settings();

    if (settings?.latitude === null || settings?.longitude === null) {
      throw new Error('La position GPS de la pharmacie est introuvable.');
    }

    return {
      name: value.name,
      phone: value.phone,
      buildingNumber: value.buildingNumber,
      street: value.street,
      city: value.city,
      postalCode: value.postalCode,
      pays: value.pays,
      openingHours: `${value.openingTime} - ${value.closingTime}`,
      latitude: settings!.latitude,
      longitude: settings!.longitude,
    };
  }

  // Decoupe la plage horaire backend en heure d'ouverture et de fermeture.
  private parseOpeningHours(value: string): {
    openingTime: string;
    closingTime: string;
  } {
    const parts = value.split(/\s*-\s*/);

    if (parts.length != 2) {
      return {
        openingTime: '08:00',
        closingTime: '22:00',
      };
    }

    return {
      openingTime: parts[0] || '08:00',
      closingTime: parts[1] || '22:00',
    };
  }

  // Met a jour le titre affiche dans le shell pharmacie.
  ngOnInit(): void {
    this.titleService.set('Ma pharmacie');
  }
}

