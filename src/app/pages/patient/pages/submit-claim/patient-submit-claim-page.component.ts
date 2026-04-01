import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  LucideAngularModule,
  MessageSquareWarning,
  Send
} from 'lucide-angular';

type Status = 'idle' | 'submitting' | 'success';

interface ClaimTypeOption {
  readonly value: string;
  readonly label: string;
}

@Component({
  selector: 'app-patient-submit-claim-page',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  template: `
    @if (status() === 'success') {
      <div class="patient-submit-claim patient-submit-claim--success">
        <header class="patient-submit-claim__header">
          <div class="patient-submit-claim__header-row">
            <button type="button" class="patient-submit-claim__back" (click)="backToHelpCenter()" aria-label="Retour au centre d'aide">
              <lucide-icon [img]="chevronLeftIcon" [size]="20" />
            </button>
            <h2>Faire une r&eacute;clamation</h2>
          </div>
        </header>

        <section class="patient-submit-claim__success-content">
          <div class="patient-submit-claim__success-icon-wrap">
            <lucide-icon [img]="checkCircleIcon" [size]="44" />
          </div>
          <h3>R&eacute;clamation envoy&eacute;e</h3>
          <p>
            Votre r&eacute;clamation a bien &eacute;t&eacute; enregistr&eacute;e. Notre &eacute;quipe vous r&eacute;pondra dans les
            <span>48 heures ouvr&eacute;es</span>.
          </p>
          <div class="patient-submit-claim__success-note">
            <p>Un email de confirmation vous a &eacute;t&eacute; envoy&eacute; &agrave; votre adresse enregistr&eacute;e.</p>
          </div>
          <button
            type="button"
            class="patient-submit-claim__submit patient-submit-claim__submit--success"
            (click)="backToHelpCenter()"
          >
            Retour au centre d'aide
          </button>
        </section>
      </div>
    } @else {
      <div class="patient-submit-claim">
        <header class="patient-submit-claim__header">
          <div class="patient-submit-claim__header-row">
            <button type="button" class="patient-submit-claim__back" (click)="backToHelpCenter()" aria-label="Retour au centre d'aide">
              <lucide-icon [img]="chevronLeftIcon" [size]="20" />
            </button>
            <h2>Faire une r&eacute;clamation</h2>
          </div>
        </header>

        <div class="patient-submit-claim__body">
          <div class="patient-submit-claim__banner">
            <lucide-icon class="patient-submit-claim__banner-icon" [img]="alertTriangleIcon" [size]="18" />
            <p>
              D&eacute;crivez votre probl&egrave;me avec pr&eacute;cision. Notre &eacute;quipe traitera votre r&eacute;clamation dans les
              <strong>48h ouvr&eacute;es</strong>.
            </p>
          </div>

          <form class="patient-submit-claim__form" [formGroup]="form" (ngSubmit)="submit()">
            <div>
              <label>Type de r&eacute;clamation <span>*</span></label>

              <div class="patient-submit-claim__select-wrap">
                <button
                  type="button"
                  class="patient-submit-claim__select"
                  [class.patient-submit-claim__select--open]="selectOpen()"
                  [class.patient-submit-claim__select--error]="!!errors().type"
                  (click)="selectOpen.set(!selectOpen())"
                >
                  @if (selectedLabel()) {
                    <span>{{ selectedLabel() }}</span>
                  } @else {
                    <span class="patient-submit-claim__placeholder">S&eacute;lectionnez un type&hellip;</span>
                  }
                  <lucide-icon [img]="chevronDownIcon" [size]="16" [class.patient-submit-claim__chevron--open]="selectOpen()" />
                </button>

                @if (selectOpen()) {
                  <div class="patient-submit-claim__options">
                    @for (type of claimTypes; track type.value) {
                      <button
                        type="button"
                        class="patient-submit-claim__option"
                        [class.patient-submit-claim__option--selected]="form.controls.claimType.value === type.value"
                        (click)="selectType(type.value)"
                      >
                        @if (form.controls.claimType.value === type.value) {
                          <lucide-icon [img]="checkCircleIcon" [size]="14" class="patient-submit-claim__option-check" />
                        }
                        <span [class.patient-submit-claim__option-label--offset]="form.controls.claimType.value !== type.value">{{ type.label }}</span>
                      </button>
                    }
                  </div>
                }
              </div>

              @if (errors().type) {
                <p class="patient-submit-claim__error">{{ errors().type }}</p>
              }
            </div>

            <div>
              <label>Description de la r&eacute;clamation <span>*</span></label>
              <textarea
                rows="6"
                formControlName="claimText"
                placeholder="D&eacute;crivez votre probl&egrave;me en d&eacute;tail : date de l'incident, nom de la pharmacie concern&eacute;e, ce qui s'est pass&eacute;&hellip;"
                [class.patient-submit-claim__textarea--error]="!!errors().text"
                (input)="clearTextError()"
              ></textarea>
              <div class="patient-submit-claim__textarea-meta">
                @if (errors().text) {
                  <p class="patient-submit-claim__error">{{ errors().text }}</p>
                } @else {
                  <span></span>
                }
                <small [class.patient-submit-claim__counter--ok]="textCount() >= 20">{{ textCount() }} / 1000</small>
              </div>
            </div>

            <div class="patient-submit-claim__privacy-note">
              <lucide-icon class="patient-submit-claim__privacy-icon" [img]="messageSquareWarningIcon" [size]="16" />
              <p>
                Vos donn&eacute;es sont trait&eacute;es conform&eacute;ment &agrave; notre politique de confidentialit&eacute;. La r&eacute;clamation sera
                transmise &agrave; notre &eacute;quipe qualit&eacute; et &agrave; la pharmacie concern&eacute;e si n&eacute;cessaire.
              </p>
            </div>

            <button type="submit" class="patient-submit-claim__submit" [disabled]="status() === 'submitting'">
              @if (status() === 'submitting') {
                <span class="patient-submit-claim__spinner"></span>
                Envoi en cours&hellip;
              } @else {
                <lucide-icon [img]="sendIcon" [size]="16" />
                Envoyer la r&eacute;clamation
              }
            </button>
          </form>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .patient-submit-claim {
        min-height: 100%;
        background: #f8fffe;
      }

      .patient-submit-claim__header {
        position: sticky;
        top: 0;
        z-index: 10;
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 24px 20px 16px;
      }

      .patient-submit-claim__header-row {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 4px;
      }

      .patient-submit-claim__back {
        width: 32px;
        height: 32px;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: #374151;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.2s ease;
      }

      .patient-submit-claim__header h2 {
        margin: 0;
        color: #111827;
        font-size: 20px;
        font-weight: 500;
      }

      .patient-submit-claim__body {
        padding: 20px 20px 40px;
      }

      .patient-submit-claim__banner {
        margin-bottom: 24px;
        border: 1px solid #fde68a;
        border-radius: 16px;
        background: #fff7ed;
        color: #92400e;
        padding: 16px;
        display: flex;
        gap: 12px;
        align-items: flex-start;
      }

      .patient-submit-claim__banner-icon {
        flex-shrink: 0;
        margin-top: 2px;
      }

      .patient-submit-claim__banner p {
        margin: 0;
        font-size: 13px;
        line-height: 1.6;
      }

      .patient-submit-claim__banner strong {
        margin-left: 4px;
        font-weight: 500;
      }

      .patient-submit-claim__form {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      label {
        display: block;
        color: #374151;
        font-size: 13px;
        margin-bottom: 6px;
      }

      label span {
        color: #ef4444;
      }

      .patient-submit-claim__select-wrap {
        position: relative;
      }

      .patient-submit-claim__select {
        width: 100%;
        border-radius: 12px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        min-height: 48px;
        padding: 10px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: #111827;
        font-size: 14px;
        text-align: left;
        cursor: pointer;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      .patient-submit-claim__select:hover {
        border-color: #d1d5db;
      }

      .patient-submit-claim__select--open {
        border-color: #0ea5a4;
        box-shadow: 0 0 0 2px rgba(14, 165, 164, 0.2);
      }

      .patient-submit-claim__select--error {
        border-color: #f87171;
      }

      .patient-submit-claim__placeholder {
        color: #9ca3af;
      }

      .patient-submit-claim__chevron--open {
        transform: rotate(180deg);
      }

      .patient-submit-claim__select lucide-icon {
        color: #9ca3af;
        transition: transform 0.2s ease;
      }

      .patient-submit-claim__options {
        position: absolute;
        top: calc(100% + 6px);
        left: 0;
        right: 0;
        z-index: 20;
        background: #ffffff;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
        overflow: hidden;
      }

      .patient-submit-claim__option {
        width: 100%;
        border: none;
        border-bottom: 1px solid #f3f4f6;
        background: #ffffff;
        color: #374151;
        font-size: 14px;
        text-align: left;
        padding: 12px 16px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 10px;
        transition: background-color 0.2s ease, color 0.2s ease;
      }

      .patient-submit-claim__option:last-child {
        border-bottom: none;
      }

      .patient-submit-claim__option:hover {
        background: #f0fdfa;
      }

      .patient-submit-claim__option--selected {
        background: #f0fdfa;
        color: #0ea5a4;
      }

      .patient-submit-claim__option-check {
        color: #0ea5a4;
        flex-shrink: 0;
      }

      .patient-submit-claim__option-label--offset {
        padding-left: 22px;
      }

      textarea {
        width: 100%;
        border-radius: 12px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        color: #111827;
        font-size: 14px;
        line-height: 1.5;
        padding: 12px 16px;
        resize: none;
        outline: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      textarea::placeholder {
        color: #9ca3af;
      }

      textarea:focus {
        border-color: #0ea5a4;
        box-shadow: 0 0 0 2px rgba(14, 165, 164, 0.2);
      }

      .patient-submit-claim__textarea--error {
        border-color: #f87171;
      }

      .patient-submit-claim__textarea-meta {
        margin-top: 4px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .patient-submit-claim__textarea-meta small {
        color: #9ca3af;
        font-size: 12px;
      }

      .patient-submit-claim__counter--ok {
        color: #0ea5a4 !important;
      }

      .patient-submit-claim__error {
        margin: 4px 0 0;
        color: #ef4444;
        font-size: 12px;
      }

      .patient-submit-claim__privacy-note {
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        background: #f9fafb;
        padding: 12px 16px;
        display: flex;
        gap: 10px;
        align-items: flex-start;
        color: #6b7280;
      }

      .patient-submit-claim__privacy-icon {
        flex-shrink: 0;
        margin-top: 2px;
      }

      .patient-submit-claim__privacy-note p {
        margin: 0;
        font-size: 12px;
        line-height: 1.6;
      }

      .patient-submit-claim__submit {
        width: 100%;
        border: none;
        border-radius: 12px;
        background: #0ea5a4;
        color: #ffffff;
        min-height: 54px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-size: 15px;
        cursor: pointer;
        margin-top: 8px;
        transition: background-color 0.2s ease;
      }

      .patient-submit-claim__submit--success {
        max-width: 320px;
        margin-top: 24px;
      }

      .patient-submit-claim__submit:active {
        background: #0b8c8b;
      }

      .patient-submit-claim__submit:disabled {
        opacity: 0.65;
        cursor: wait;
      }

      .patient-submit-claim__spinner {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid #ffffff;
        border-top-color: transparent;
        animation: spin 0.8s linear infinite;
      }

      .patient-submit-claim--success {
        min-height: 100%;
        display: flex;
        flex-direction: column;
      }

      .patient-submit-claim__success-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 16px;
        padding: 32px;
      }

      .patient-submit-claim__success-icon-wrap {
        width: 80px;
        height: 80px;
        border-radius: 999px;
        background: #f0fdfa;
        color: #0ea5a4;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 8px;
      }

      .patient-submit-claim__success-content h3 {
        margin: 0;
        color: #111827;
        font-size: 20px;
        font-weight: 500;
      }

      .patient-submit-claim__success-content p {
        margin: 0;
        color: #6b7280;
        font-size: 14px;
        line-height: 1.6;
        max-width: 320px;
      }

      .patient-submit-claim__success-content p span {
        color: #0ea5a4;
      }

      .patient-submit-claim__success-note {
        width: 100%;
        max-width: 320px;
        border-radius: 12px;
        border: 1px solid #fde68a;
        background: #fff7ed;
        text-align: left;
        padding: 12px 16px;
      }

      .patient-submit-claim__success-note p {
        color: #92400e;
        font-size: 12px;
      }

      @keyframes spin {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }

      button:focus-visible,
      textarea:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      .patient-submit-claim__back:active {
        background: #e5e7eb;
      }

      @media (hover: hover) {
        .patient-submit-claim__back:hover {
          background: #f3f4f6;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientSubmitClaimPageComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly status = signal<Status>('idle');
  readonly selectOpen = signal(false);
  readonly errors = signal<{ type?: string; text?: string }>({});

  readonly claimTypes: ReadonlyArray<ClaimTypeOption> = [
    { value: 'pharmacie', label: 'Probl\u00e8me avec une pharmacie' },
    { value: 'medicament', label: 'M\u00e9dicament incorrect ou manquant' },
    { value: 'reservation', label: 'Probl\u00e8me de r\u00e9servation' },
    { value: 'livraison', label: 'Retard ou probl\u00e8me de livraison' },
    { value: 'facturation', label: 'Erreur de facturation' },
    { value: 'appli', label: "Bug ou dysfonctionnement de l'application" },
    { value: 'confidentialite', label: 'Probl\u00e8me de confidentialit\u00e9 / donn\u00e9es' },
    { value: 'autre', label: 'Autre' }
  ];

  readonly form = this.formBuilder.group({
    claimType: this.formBuilder.control(''),
    claimText: this.formBuilder.control('', [Validators.maxLength(1000)])
  });

  readonly selectedLabel = computed(() =>
    this.claimTypes.find((type) => type.value === this.form.controls.claimType.value)?.label ?? ''
  );

  readonly textCount = computed(() => this.form.controls.claimText.value.length);

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly chevronDownIcon = ChevronDown;
  protected readonly alertTriangleIcon = AlertTriangle;
  protected readonly messageSquareWarningIcon = MessageSquareWarning;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly sendIcon = Send;

  private submitTimeoutId: number | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.submitTimeoutId !== null) {
        window.clearTimeout(this.submitTimeoutId);
      }
    });
  }

  backToHelpCenter(): void {
    void this.router.navigateByUrl('/patient/help');
  }

  selectType(value: string): void {
    this.form.controls.claimType.setValue(value);
    this.selectOpen.set(false);
    this.errors.update((current) => ({ ...current, type: undefined }));
  }

  submit(): void {
    if (!this.validate()) {
      return;
    }

    this.status.set('submitting');
    this.submitTimeoutId = window.setTimeout(() => {
      this.status.set('success');
    }, 1400);
  }

  clearTextError(): void {
    if (!this.errors().text) {
      return;
    }

    this.errors.update((current) => ({ ...current, text: undefined }));
  }

  private validate(): boolean {
    const nextErrors: { type?: string; text?: string } = {};
    const claimType = this.form.controls.claimType.value;
    const claimText = this.form.controls.claimText.value.trim();

    if (!claimType) {
      nextErrors.type = 'Veuillez s\u00e9lectionner un type de r\u00e9clamation.';
    }

    if (!claimText) {
      nextErrors.text = 'Veuillez d\u00e9crire votre r\u00e9clamation.';
    } else if (claimText.length < 20) {
      nextErrors.text = 'La description doit contenir au moins 20 caract\u00e8res.';
    }

    this.errors.set(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }
}
