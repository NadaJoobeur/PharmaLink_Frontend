import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Info,
  LucideAngularModule,
  PackageSearch,
  Pill,
  Plus,
  ScanLine,
  Search,
  SlidersHorizontal,
  X
} from 'lucide-angular';
import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { Medication } from '../../../../../core/patient/models/medication.model';

interface SelectedMedicationItem {
  readonly medication: Medication;
}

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
  readonly selectedMedications = signal<ReadonlyArray<SelectedMedicationItem>>([]);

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
  readonly selectedMedicationCount = computed(() => this.selectedMedications().length);
  readonly completion = computed(() => this.resolveCompletion(this.query(), this.suggestions()));
  // Affiche la banniere quand la recherche est complete, sans resultat, saisie significative.
  readonly showBannerDemande = computed(() => {
    const qLen = this.query().trim().length;
    const hasQuery = qLen !== 0 && qLen !== 1 && qLen !== 2;
    return this.hasResults() && this.results().length === 0 && !this.isSearching() && hasQuery;
  });

  // Contexte medicament base sur la saisie libre du patient.
  readonly demandeContext = computed(() => {
    const q = this.query().trim();
    if (q.length === 0 || q.length === 1 || q.length === 2) { return null; }
    return {
      nom: q,
      nomMedicamentLibre: q,
      formePharmaceutique: this.selectedForm().trim() || undefined,
      dose: this.dosageAmount().trim() || undefined,
      unite: this.dosageAmount().trim() ? this.dosageUnit().trim() : undefined,
      source: 'search' as const
    };
  });


  protected readonly searchIcon = Search;
  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly scanIcon = ScanLine;
  protected readonly xIcon = X;
  protected readonly plusIcon = Plus;
  protected readonly checkIcon = Check;
  protected readonly slidersIcon = SlidersHorizontal;
  protected readonly chevronDownIcon = ChevronDown;
  protected readonly infoIcon = Info;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly pillIcon = Pill;
  protected readonly packageSearchIcon = PackageSearch;

  signalerBesoin(): void {
    const context = this.demandeContext();
    if (!context) {
      return;
    }

    this.facade.setSignalementContext(context);
    void this.router.navigateByUrl('/patient/signalement-results');
  }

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
    this.facade.clearOrdonnanceAttachment();
    void this.router.navigateByUrl('/patient/search-results');
  }

  onSearchSubmit(): void {
    const matchedResults = this.results();
    const exactMatch = matchedResults.find((medication) =>
      [medication.name, medication.dci].some((value) => this.normalizeForMatch(value) === this.normalizeForMatch(this.query()))
    );

    if (exactMatch) {
      this.selectMedication(exactMatch);
      return;
    }

    if (matchedResults.length === 1) {
      this.selectMedication(matchedResults[0]);
    }
  }

  // Cette methode ajoute une carte medicament a la liste de recherche.
  selectMedication(medication: Medication): void {
    this.selectedMedications.update((current) => {
      const existingIndex = current.findIndex((item) => this.isSameMedication(item.medication, medication));

      if (existingIndex === -1) {
        return [...current, { medication }];
      }

      return current;
    });
  }

  // Cette methode ajoute toutes les cartes visibles a la liste de recherche.
  addAllResults(): void {
    for (const medication of this.results()) {
      this.selectMedication(medication);
    }
  }

  removeSelectedMedication(medicationId: string): void {
    this.selectedMedications.update((current) => current.filter((item) => item.medication.id !== medicationId));
  }

  isMedicationSelected(medication: Medication): boolean {
    return this.selectedMedications().some((item) => this.isSameMedication(item.medication, medication));
  }

  // Cette methode lance la recherche pharmacie pour la liste selectionnee.
  searchSelectedMedications(): void {
    const selectedItems = this.selectedMedications();
    const medicationsWithQuantities = selectedItems.flatMap((item) =>
      this.equivalentIds(item.medication).map((medicationId) => ({
        medicationId,
        quantity: 1
      }))
    );
    const medicationIds = medicationsWithQuantities.map((item) => item.medicationId);

    if (medicationIds.length === 0) {
      return;
    }

    this.facade.setSelectedMedicationQuantities(medicationsWithQuantities);
    this.facade.setSearchQuery(selectedItems.map((item) => item.medication.name).join(', '));
    this.facade.clearOrdonnanceAttachment();
    void this.router.navigateByUrl('/patient/search-results');
  }

  private equivalentIds(medication: Medication): ReadonlyArray<string> {
    return medication.equivalentIds?.length ? medication.equivalentIds : [medication.id];
  }

  private isSameMedication(left: Medication, right: Medication): boolean {
    const rightIds = new Set(this.equivalentIds(right));
    return this.equivalentIds(left).some((id) => rightIds.has(id));
  }

  private resolveCompletion(
    query: string,
    suggestions: ReadonlyArray<string>
  ): { readonly value: string; readonly tail: string } | null {
    const rawQuery = query.trim();

    if (rawQuery.length < 2) {
      return null;
    }

    const normalizedQuery = rawQuery.toLocaleLowerCase('fr');
    const value = suggestions.find((suggestion) =>
      suggestion.toLocaleLowerCase('fr').startsWith(normalizedQuery)
    );

    if (!value || value.toLocaleLowerCase('fr') === normalizedQuery) {
      return null;
    }

    return {
      value,
      tail: this.matchTypedCasing(value.slice(rawQuery.length), rawQuery)
    };
  }

  private matchTypedCasing(tail: string, typedValue: string): string {
    if (!tail) {
      return tail;
    }

    if (typedValue === typedValue.toUpperCase()) {
      return tail.toUpperCase();
    }

    return tail.toLowerCase();
  }

  private normalizeForMatch(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }
}
