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
  Phone,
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

  readonly chevronLeftIcon = ChevronLeft;
  readonly chevronUpIcon = ChevronUp;
  readonly userIcon = User;
  readonly mailIcon = Mail;
  readonly phoneIcon = Phone;
  readonly calendarIcon = Calendar;
  readonly mapPinIcon = MapPin;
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

  private normalizeCity(value: string | null | undefined): string {
    return (value ?? '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }
}

