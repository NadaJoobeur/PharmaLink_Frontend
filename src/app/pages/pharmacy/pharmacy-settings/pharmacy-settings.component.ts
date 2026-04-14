import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { debounceTime, map, startWith } from 'rxjs';

import { ReadonlyBannerComponent } from '../../../components/pharmacy-components/pharmacy-settings-components/readonly-banner/readonly-banner.component';
import { SettingsSectionCardComponent } from '../../../components/pharmacy-components/pharmacy-settings-components/settings-section-card/settings-section-card.component';
import { PharmacySettingsPayload } from '../../../../models/pharmacy-settings.model';
import { ActionSuccessBannerComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/action-success-banner/action-success-banner.component';
import { PharmacySettingsFacade } from './pharmacy-settings.facade';
import { PageTitleService } from '../../../../services/page-title.service';

type PharmacySettingsForm = {
  name: FormControl<string>;
  description: FormControl<string>;
  phone: FormControl<string>;
  email: FormControl<string>;
  buildingNumber: FormControl<string>;
  street: FormControl<string>;
  city: FormControl<string>;
  postalCode: FormControl<string>;
  pays: FormControl<string>;
  openingHours: FormControl<string>;
};

type PharmacySettingsFormValue = {
  name: string;
  description: string;
  phone: string;
  email: string;
  buildingNumber: string;
  street: string;
  city: string;
  postalCode: string;
  pays: string;
  openingHours: string;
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
export class PharmacySettingsComponent {
  readonly facade = inject(PharmacySettingsFacade);
  private readonly destroyRef = inject(DestroyRef);
  private readonly titleService = inject(PageTitleService);
  readonly form = new FormGroup<PharmacySettingsForm>({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(300)],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    buildingNumber: new FormControl('', {
      nonNullable: true,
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
      validators: [Validators.required],
    }),
    pays: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    openingHours: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  private readonly formValue = toSignal(
  this.form.valueChanges.pipe(
    startWith(this.form.getRawValue()),
    debounceTime(0),
    map(() => this.form.getRawValue()),
  ),
  {
    initialValue: this.form.getRawValue(),
  },
);
  readonly fullAddressPreview = computed(() => {
    const value = this.formValue();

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

      this.form.patchValue(
        {
          name: settings.name,
          description: settings.description,
          phone: settings.phone,
          email: settings.email,
          buildingNumber: settings.buildingNumber,
          street: settings.street,
          city: settings.city,
          postalCode: settings.postalCode,
          pays: settings.pays,
          openingHours: settings.openingHours,
        },
        { emitEvent: false },
      );
    });

    effect(() => {
      if (this.facade.isReadOnly()) {
        this.form.disable({ emitEvent: false });
        return;
      }

      this.form.enable({ emitEvent: false });
    });

    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (this.facade.saveSuccess()) {
          this.facade.dismissSuccess();
        }
      });
  }

  onSubmit(): void {
    if (this.facade.isReadOnly() || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload: PharmacySettingsPayload = this.form.getRawValue();
    this.facade.save(payload);
  }

  resetForm(): void {
    const settings = this.facade.settings();

    if (!settings) {
      return;
    }

    this.form.reset({
      name: settings.name,
      description: settings.description,
      phone: settings.phone,
      email: settings.email,
      buildingNumber: settings.buildingNumber,
      street: settings.street,
      city: settings.city,
      postalCode: settings.postalCode,
      pays: settings.pays,
      openingHours: settings.openingHours,
    });
    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.facade.dismissSuccess();
  }

  protected hasError(controlName: keyof PharmacySettingsForm): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }
  ngOnInit(): void {
    this.titleService.set('Ma pharmacie');
  }
}
