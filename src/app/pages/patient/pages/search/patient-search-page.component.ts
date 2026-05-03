import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Info,
  LucideAngularModule,
  Pill,
  ScanLine,
  Search,
  SlidersHorizontal,
  X
} from 'lucide-angular';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { Medication } from '../../../../../core/patient/models/medication.model';

@Component({
  selector: 'app-patient-search-page',
  standalone: true,
  imports: [LucideAngularModule, FormsModule],
  templateUrl: './patient-search-page.component.html',
  styleUrl: './patient-search-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
// Cette page pilote la recherche patient par nom, DCI, forme et dosage.
export class PatientSearchPageComponent {
  readonly query = signal('');
  readonly selectedForm = signal('');
  readonly dosageAmount = signal('');
  readonly dosageUnit = signal('mg');

  readonly facade = inject(PatientAppFacade);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  readonly hasActiveFilters = computed(() => this.selectedForm() !== '' || this.dosageAmount().trim() !== '');
  readonly activeFilterCount = computed(
    () => (this.selectedForm() ? 1 : 0) + (this.dosageAmount().trim() ? 1 : 0)
  );

  readonly isSearching = signal(false);

  private readonly searchResultsState = toSignal(
    combineLatest([
      toObservable(this.query),
      toObservable(this.selectedForm),
      toObservable(this.dosageAmount),
      toObservable(this.dosageUnit)
    ]).pipe(
      debounceTime(250),
      map(([query, selectedForm, dosageAmount, dosageUnit]) => ({
        query: query.trim(),
        selectedForm,
        dosageAmount: dosageAmount.trim(),
        dosageUnit
      })),
      distinctUntilChanged(
        (previous, current) =>
          previous.query === current.query &&
          previous.selectedForm === current.selectedForm &&
          previous.dosageAmount === current.dosageAmount &&
          previous.dosageUnit === current.dosageUnit
      ),
      switchMap(({ query, selectedForm, dosageAmount, dosageUnit }) => {
        if (!query && !selectedForm && !dosageAmount) {
          this.isSearching.set(false);
          return of([] as ReadonlyArray<Medication>);
        }

        this.isSearching.set(true);

        return this.facade.searchMedications(query, selectedForm, dosageAmount, dosageUnit).pipe(
          map((results) => {
            this.isSearching.set(false);
            return results;
          })
        );
      })
    ),
    { initialValue: [] as ReadonlyArray<Medication> }
  );

  readonly results = computed(() => this.searchResultsState());
  readonly suggestions = computed(() => this.facade.searchSuggestions(this.query()));
  readonly hasResults = computed(() => this.query().trim() !== '' || this.hasActiveFilters());

  protected readonly searchIcon = Search;
  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly scanIcon = ScanLine;
  protected readonly xIcon = X;
  protected readonly slidersIcon = SlidersHorizontal;
  protected readonly chevronDownIcon = ChevronDown;
  protected readonly infoIcon = Info;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly pillIcon = Pill;

  goBack(): void {
    this.location.back();
  }

  goTo(path: string): void {
    void this.router.navigateByUrl(path);
  }

  clearFilters(): void {
    this.selectedForm.set('');
    this.dosageAmount.set('');
    this.dosageUnit.set('mg');
  }

  viewNearbyPharmacies(): void {
    this.facade.setSelectedMedications([]);
    this.facade.setSearchQuery('');
    void this.router.navigateByUrl('/patient/search-results');
  }

  onSearchSubmit(): void {
    const matchedResults = this.results();

    if (matchedResults.length === 1) {
      this.selectMedication(matchedResults[0]);
      return;
    }

    this.searchAll();
  }

  // Cette methode ouvre les pharmacies pour une seule carte medicament.
  selectMedication(medication: Medication): void {
    const ids = medication.equivalentIds?.length ? medication.equivalentIds : [medication.id];
    this.facade.setSelectedMedications(ids);
    this.facade.setSearchQuery(this.query());
    void this.router.navigateByUrl('/patient/search-results');
  }

  // Cette methode ouvre les pharmacies pour toutes les cartes visibles.
  searchAll(): void {
    const medicationIds = [...new Set(
      this.results().flatMap((medication) =>
        medication.equivalentIds?.length ? medication.equivalentIds : [medication.id]
      )
    )];

    if (medicationIds.length === 0) {
      return;
    }

    this.facade.setSelectedMedications(medicationIds);
    this.facade.setSearchQuery(this.query());
    void this.router.navigateByUrl('/patient/search-results');
  }
}
