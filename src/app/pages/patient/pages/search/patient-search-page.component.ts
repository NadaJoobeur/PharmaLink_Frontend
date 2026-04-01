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

import { PatientAppFacade } from '../../../../core/patient/facades/patient-app.facade';

@Component({
  selector: 'app-patient-search-page',
  standalone: true,
  imports: [LucideAngularModule, FormsModule],
  template: `
    <div class="patient-search">
      <header class="patient-search__head">
        <div class="patient-search__row">
          <button type="button" class="patient-search__back" (click)="goBack()">
            <lucide-icon [img]="arrowLeftIcon" [size]="22" />
          </button>

          <div class="patient-search__input-wrap">
            <lucide-icon [img]="searchIcon" [size]="18" class="patient-search__input-icon" />
            <input
              type="text"
              [value]="query()"
              (input)="query.set($any($event.target).value)"
              placeholder="Nom du m&eacute;dicament ou DCI..."
              autofocus
            />
            <div class="patient-search__input-actions">
              @if (query()) {
                <button type="button" (click)="query.set('')">
                  <lucide-icon [img]="xIcon" [size]="15" />
                </button>
              }
              <button type="button" title="Scanner une ordonnance" (click)="goTo('/patient/scan')">
                <lucide-icon [img]="scanIcon" [size]="18" />
              </button>
            </div>
          </div>
        </div>

        <div class="patient-search__filters">
          <div class="patient-search__filters-label">
            <lucide-icon [img]="slidersIcon" [size]="13" />
            <span>Filtres avanc&eacute;s</span>
            @if (activeFilterCount() > 0) {
              <span class="patient-search__count">{{ activeFilterCount() }}</span>
            }
          </div>

          <label>
            Forme pharmaceutique
            <span class="patient-search__select-wrap">
              <select [value]="selectedForm()" (change)="selectedForm.set($any($event.target).value)">
                <option value="">Toutes les formes</option>
                @for (form of facade.formFilters; track form.value) {
                  <option [value]="form.value">{{ form.label }}</option>
                }
              </select>
              <lucide-icon [img]="chevronDownIcon" [size]="16" />
            </span>
          </label>

          <label>
            Dosage
            <div class="patient-search__dosage-row">
              <input
                type="number"
                min="0"
                [value]="dosageAmount()"
                (input)="dosageAmount.set($any($event.target).value)"
                placeholder="Ex : 500"
              />
              <span class="patient-search__select-wrap patient-search__select-wrap--small">
                <select [value]="dosageUnit()" (change)="dosageUnit.set($any($event.target).value)">
                  @for (unit of facade.dosageUnits; track unit) {
                    <option [value]="unit">{{ unit }}</option>
                  }
                </select>
                <lucide-icon [img]="chevronDownIcon" [size]="13" />
              </span>
            </div>
          </label>

          @if (hasActiveFilters()) {
            <button type="button" class="patient-search__clear" (click)="clearFilters()">
              <lucide-icon [img]="xIcon" [size]="12" />
              Effacer les filtres
            </button>
          }
        </div>
      </header>

      <section class="patient-search__body">
        @if (!hasResults()) {
          <article class="patient-search__info">
            <lucide-icon [img]="infoIcon" [size]="18" />
            <div>
              <p>Recherche par DCI</p>
              <span>
                Vous pouvez rechercher par nom commercial (ex&nbsp;: Doliprane) ou par DCI
                (ex&nbsp;: Parac&eacute;tamol). Utilisez les filtres pour affiner par forme et dosage.
              </span>
            </div>
          </article>
        }

        @if (suggestions().length > 0) {
          <article class="patient-search__suggestions">
            <p>Vouliez-vous dire ?</p>
            <div>
              @for (suggestion of suggestions(); track suggestion) {
                <button type="button" (click)="query.set(suggestion)">{{ suggestion }}</button>
              }
            </div>
          </article>
        }

        @if (hasResults() && results().length > 0) {
          <section>
            <div class="patient-search__results-head">
              <p>{{ results().length }} resultat@if (results().length > 1) {s}</p>
              @if (results().length > 1) {
                <button type="button" (click)="searchAll()">
                  Voir pharmacies <lucide-icon [img]="chevronRightIcon" [size]="14" />
                </button>
              }
            </div>

            <div class="patient-search__results-grid">
              @for (medication of results(); track medication.id) {
                <button type="button" class="patient-search__result" (click)="selectMedication(medication.id)">
                  <span class="patient-search__pill"><lucide-icon [img]="pillIcon" [size]="18" /></span>
                  <span class="patient-search__result-main">
                    <span class="patient-search__result-title">
                      <span>{{ medication.name }}</span>
                      @if (medication.generic) {
                        <span class="patient-search__generic">G&eacute;n&eacute;rique</span>
                      }
                    </span>
                    <span class="patient-search__result-sub">{{ medication.dci }} &mdash; {{ medication.dosage }} &mdash; {{ medication.form }}</span>
                    @if (medication.generic && medication.genericOf) {
                      <span class="patient-search__result-note">&Eacute;quivalent de {{ medication.genericOf }}</span>
                    }
                  </span>
                  <lucide-icon [img]="chevronRightIcon" [size]="18" class="patient-search__result-arrow" />
                </button>
              }
            </div>
          </section>
        }

        @if (hasResults() && results().length === 0) {
          <section class="patient-search__empty">
            <span><lucide-icon [img]="searchIcon" [size]="28" /></span>
            <p>Aucun r&eacute;sultat</p>
            <small>V&eacute;rifiez l'orthographe ou essayez d'autres filtres</small>
          </section>
        }
      </section>
    </div>
  `,
  styles: [
    `
      .patient-search {
        min-height: 100%;
        background: #f8fffe;
      }

      .patient-search__head {
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 16px;
        position: sticky;
        top: 56px;
        z-index: 10;
      }

      .patient-search__row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .patient-search__back {
        border: none;
        background: transparent;
        color: #374151;
        width: 36px;
        height: 36px;
        margin-left: -6px;
        border-radius: 12px;
        transition: background-color 0.2s ease;
      }

      .patient-search__input-wrap {
        position: relative;
        flex: 1;
      }

      .patient-search__input-wrap input {
        width: 100%;
        border: none;
        outline: none;
        border-radius: 12px;
        background: #f3f4f6;
        padding: 12px 52px 12px 36px;
        font-size: 15px;
        transition: box-shadow 0.2s ease;
      }

      .patient-search__input-icon {
        position: absolute;
        left: 12px;
        top: 50%;
        transform: translateY(-50%);
        color: #9ca3af;
      }

      .patient-search__input-actions {
        position: absolute;
        right: 8px;
        top: 50%;
        transform: translateY(-50%);
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }

      .patient-search__input-actions button {
        border: none;
        background: transparent;
        color: #9ca3af;
        width: 24px;
        height: 24px;
        border-radius: 8px;
        transition: color 0.2s ease, background-color 0.2s ease;
      }

      .patient-search__filters {
        margin-top: 12px;
        display: grid;
        gap: 12px;
      }

      .patient-search__filters-label {
        color: #0ea5a4;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .patient-search__count {
        border-radius: 999px;
        background: #0ea5a4;
        color: #ffffff;
        padding: 2px 6px;
        font-size: 10px;
      }

      label {
        display: grid;
        gap: 8px;
        color: #6b7280;
        font-size: 12px;
      }

      .patient-search__select-wrap {
        position: relative;
      }

      .patient-search__select-wrap select {
        width: 100%;
        border: none;
        outline: none;
        border-radius: 12px;
        background: #f3f4f6;
        padding: 10px 36px 10px 12px;
        appearance: none;
        color: #374151;
        font-size: 14px;
        cursor: pointer;
        transition: box-shadow 0.2s ease;
      }

      .patient-search__select-wrap lucide-icon {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        color: #9ca3af;
      }

      .patient-search__dosage-row {
        display: flex;
        gap: 8px;
      }

      .patient-search__dosage-row input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        border-radius: 12px;
        background: #f3f4f6;
        padding: 10px 12px;
        color: #374151;
        font-size: 14px;
        transition: box-shadow 0.2s ease;
      }

      .patient-search__select-wrap--small {
        width: 92px;
      }

      .patient-search__clear {
        border: none;
        background: transparent;
        color: #dc2626;
        font-size: 13px;
        display: inline-flex;
        gap: 4px;
        align-items: center;
        justify-self: start;
      }

      .patient-search__body {
        padding: 16px 20px 0;
      }

      .patient-search__info {
        border-radius: 16px;
        background: #eff6ff;
        padding: 16px;
        color: #2563eb;
        display: flex;
        gap: 12px;
      }

      .patient-search__info p {
        margin: 0 0 4px;
        color: #1d4ed8;
        font-size: 14px;
      }

      .patient-search__info span {
        color: #374151;
        font-size: 13px;
        line-height: 1.45;
      }

      .patient-search__suggestions {
        margin-bottom: 16px;
      }

      .patient-search__suggestions p {
        margin: 0 0 8px;
        color: #6b7280;
        font-size: 12px;
      }

      .patient-search__suggestions div {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .patient-search__suggestions button {
        border: 1px solid rgba(217, 119, 6, 0.2);
        border-radius: 999px;
        background: #fef3c7;
        color: #92400e;
        padding: 6px 12px;
        font-size: 13px;
      }

      .patient-search__results-head {
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .patient-search__results-head p {
        margin: 0;
        color: #6b7280;
        font-size: 13px;
      }

      .patient-search__results-head button {
        border: none;
        background: transparent;
        color: #0ea5a4;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        font-size: 13px;
      }

      .patient-search__results-grid {
        display: grid;
        gap: 8px;
      }

      .patient-search__result {
        border: 1px solid #e5e7eb;
        border-radius: 16px;
        background: #ffffff;
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        text-align: left;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        transition: all 0.2s ease;
      }

      .patient-search__pill {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        background: #f0fdfa;
        color: #0ea5a4;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-search__result-main {
        flex: 1;
        min-width: 0;
        display: grid;
        gap: 2px;
      }

      .patient-search__result-title {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .patient-search__result-title > span:first-child {
        color: #111827;
        font-size: 15px;
      }

      .patient-search__generic {
        border-radius: 999px;
        background: #dcfce7;
        color: #16a34a;
        padding: 2px 6px;
        font-size: 10px;
      }

      .patient-search__result-sub {
        color: #6b7280;
        font-size: 13px;
      }

      .patient-search__result-note {
        color: #9ca3af;
        font-size: 12px;
      }

      .patient-search__result-arrow {
        color: #d1d5db;
      }

      .patient-search__empty {
        padding: 48px 0;
        display: grid;
        justify-items: center;
        text-align: center;
      }

      .patient-search__empty span {
        width: 64px;
        height: 64px;
        border-radius: 999px;
        background: #f3f4f6;
        color: #9ca3af;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .patient-search__empty p {
        margin: 4px 0;
        color: #374151;
      }

      .patient-search__empty small {
        color: #6b7280;
        font-size: 14px;
      }

      @media (min-width: 640px) {
        .patient-search__results-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (min-width: 768px) {
        .patient-search__head {
          top: 0;
        }
      }

      button {
        cursor: pointer;
      }

      button:focus-visible,
      input:focus-visible,
      select:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      @media (hover: hover) {
        .patient-search__back:hover {
          background: #f3f4f6;
        }

        .patient-search__input-actions button:hover {
          color: #6b7280;
        }

        .patient-search__input-actions button:last-child:hover {
          color: #0ea5a4;
          background: #e5e7eb;
        }

        .patient-search__result:hover {
          border-color: rgba(14, 165, 164, 0.35);
          box-shadow:
            0 4px 6px -1px rgba(0, 0, 0, 0.1),
            0 2px 4px -2px rgba(0, 0, 0, 0.1);
        }
      }

      .patient-search__result:active {
        background: #f3f4f6;
      }

      .patient-search__input-wrap input,
      .patient-search__dosage-row input,
      .patient-search__select-wrap select {
        margin: 0;
        font-family: inherit;
      }

      .patient-search__input-wrap input:focus,
      .patient-search__dosage-row input:focus,
      .patient-search__select-wrap select:focus {
        box-shadow: 0 0 0 2px #0ea5a4;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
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

  readonly results = computed(() => {
    if (!this.query().trim() && !this.selectedForm() && !this.dosageAmount().trim()) {
      return [];
    }

    return this.facade.searchMedications(
      this.query(),
      this.selectedForm(),
      this.dosageAmount(),
      this.dosageUnit()
    );
  });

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

  selectMedication(medicationId: string): void {
    this.facade.setSelectedMedications([medicationId]);
    this.facade.setSearchQuery(this.query());
    void this.router.navigateByUrl('/patient/search-results');
  }

  searchAll(): void {
    const medicationIds = this.results().map((medication) => medication.id);
    if (medicationIds.length === 0) {
      return;
    }

    this.facade.setSelectedMedications(medicationIds);
    this.facade.setSearchQuery(this.query());
    void this.router.navigateByUrl('/patient/search-results');
  }
}
