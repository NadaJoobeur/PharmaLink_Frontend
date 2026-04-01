import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Contact,
  ChevronLeft,
  Eye,
  EyeOff,
  Home,
  Lock,
  LucideAngularModule,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User
} from 'lucide-angular';

import {
  EditPersonalInfoFormControls,
  PasswordField,
  PasswordStrength,
  PasswordVisibilityState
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
  template: `
    <div class="edit-personal-info">
      <header class="edit-personal-info__header">
        <div class="edit-personal-info__header-row">
          <button
            type="button"
            class="edit-personal-info__back-btn"
            (click)="cancelClicked.emit()"
            aria-label="Retour au profil"
          >
            <lucide-icon [img]="chevronLeftIcon" [size]="20" />
          </button>
          <h2>Modifier Informations Personnelles</h2>
        </div>
      </header>

      <form class="edit-personal-info__content" [formGroup]="form()" (ngSubmit)="saveClicked.emit()">
        <section class="edit-personal-info__section">
          <app-edit-personal-info-section-header
            [icon]="userIcon"
            title="Identit&eacute;"
            description="Vos informations civiles de base"
          />
          <div class="edit-personal-info__card">
            <div class="edit-personal-info__two-columns">
              <app-edit-personal-info-field label="Pr&eacute;nom">
                <app-edit-personal-info-input-wrapper [icon]="userIcon">
                  <input
                    type="text"
                    formControlName="firstName"
                    class="edit-personal-info__input"
                    placeholder="Pr&eacute;nom"
                  />
                </app-edit-personal-info-input-wrapper>
              </app-edit-personal-info-field>

              <app-edit-personal-info-field label="Nom">
                <app-edit-personal-info-input-wrapper [icon]="userIcon">
                  <input
                    type="text"
                    formControlName="lastName"
                    class="edit-personal-info__input"
                    placeholder="Nom"
                  />
                </app-edit-personal-info-input-wrapper>
              </app-edit-personal-info-field>
            </div>

            <app-edit-personal-info-field label="Date de naissance">
              <app-edit-personal-info-input-wrapper [icon]="calendarIcon">
                <input type="date" formControlName="birthDate" class="edit-personal-info__input" />
              </app-edit-personal-info-input-wrapper>
            </app-edit-personal-info-field>
          </div>
        </section>

        <section class="edit-personal-info__section">
          <app-edit-personal-info-section-header
            [icon]="contactIcon"
            title="Coordonn&eacute;es"
            description="Email et num&eacute;ro de t&eacute;l&eacute;phone"
          />
          <div class="edit-personal-info__card">
            <app-edit-personal-info-field label="Email">
              <app-edit-personal-info-input-wrapper [icon]="mailIcon">
                <input
                  type="email"
                  formControlName="email"
                  class="edit-personal-info__input"
                  placeholder="votre@email.com"
                />
              </app-edit-personal-info-input-wrapper>
            </app-edit-personal-info-field>

            <app-edit-personal-info-field label="T&eacute;l&eacute;phone">
              <app-edit-personal-info-input-wrapper [icon]="phoneIcon">
                <input
                  type="tel"
                  formControlName="phone"
                  class="edit-personal-info__input"
                  placeholder="+33 6 00 00 00 00"
                />
              </app-edit-personal-info-input-wrapper>
            </app-edit-personal-info-field>
          </div>
        </section>

        <section class="edit-personal-info__section">
          <app-edit-personal-info-section-header
            [icon]="homeIcon"
            title="Adresse postale"
            description="Votre domicile principal"
          />
          <div class="edit-personal-info__card">
            <app-edit-personal-info-field label="Rue">
              <app-edit-personal-info-input-wrapper [icon]="mapPinIcon">
                <input
                  type="text"
                  formControlName="address"
                  class="edit-personal-info__input"
                  placeholder="Num&eacute;ro et rue"
                />
              </app-edit-personal-info-input-wrapper>
            </app-edit-personal-info-field>

            <div class="edit-personal-info__two-columns">
              <app-edit-personal-info-field label="Code postal">
                <div class="edit-personal-info__plain-input">
                  <input
                    type="text"
                    formControlName="postalCode"
                    class="edit-personal-info__input"
                    placeholder="75000"
                  />
                </div>
              </app-edit-personal-info-field>

              <app-edit-personal-info-field label="Ville">
                <div class="edit-personal-info__plain-input">
                  <input
                    type="text"
                    formControlName="city"
                    class="edit-personal-info__input"
                    placeholder="Paris"
                  />
                </div>
              </app-edit-personal-info-field>
            </div>
          </div>
        </section>

        <section class="edit-personal-info__section">
          <app-edit-personal-info-section-header
            [icon]="shieldCheckIcon"
            title="S&eacute;curit&eacute; du compte"
            description="Modifiez votre mot de passe de connexion"
          />
          <div class="edit-personal-info__card">
            <app-edit-personal-info-field label="Mot de passe actuel">
              <app-edit-personal-info-input-wrapper [icon]="lockIcon">
                <input
                  [type]="showPasswords().currentPassword ? 'text' : 'password'"
                  formControlName="currentPassword"
                  class="edit-personal-info__input"
                  placeholder="........"
                />
                <button
                  type="button"
                  class="edit-personal-info__password-toggle"
                  (click)="passwordToggleClicked.emit('currentPassword')"
                  aria-label="Afficher ou masquer le mot de passe actuel"
                >
                  @if (showPasswords().currentPassword) {
                    <lucide-icon [img]="eyeOffIcon" [size]="15" />
                  } @else {
                    <lucide-icon [img]="eyeIcon" [size]="15" />
                  }
                </button>
              </app-edit-personal-info-input-wrapper>
            </app-edit-personal-info-field>

            <div class="edit-personal-info__divider"></div>

            <app-edit-personal-info-field label="Nouveau mot de passe">
              <app-edit-personal-info-input-wrapper [icon]="lockIcon">
                <input
                  [type]="showPasswords().newPassword ? 'text' : 'password'"
                  formControlName="newPassword"
                  class="edit-personal-info__input"
                  placeholder="........"
                />
                <button
                  type="button"
                  class="edit-personal-info__password-toggle"
                  (click)="passwordToggleClicked.emit('newPassword')"
                  aria-label="Afficher ou masquer le nouveau mot de passe"
                >
                  @if (showPasswords().newPassword) {
                    <lucide-icon [img]="eyeOffIcon" [size]="15" />
                  } @else {
                    <lucide-icon [img]="eyeIcon" [size]="15" />
                  }
                </button>
              </app-edit-personal-info-input-wrapper>

              @if (passwordStrength(); as strength) {
                <div class="edit-personal-info__strength">
                  <div class="edit-personal-info__strength-track">
                    <div
                      class="edit-personal-info__strength-fill"
                      [style.width]="strength.width"
                      [style.backgroundColor]="strength.color"
                    ></div>
                  </div>
                  <p class="edit-personal-info__strength-text" [style.color]="strength.color">
                    S&eacute;curit&eacute; : {{ strength.level }}
                  </p>
                </div>
              }
            </app-edit-personal-info-field>

            <app-edit-personal-info-field label="Confirmer le nouveau mot de passe">
              <app-edit-personal-info-input-wrapper [icon]="lockIcon" [borderColor]="confirmBorderColor()">
                <input
                  [type]="showPasswords().confirmPassword ? 'text' : 'password'"
                  formControlName="confirmPassword"
                  class="edit-personal-info__input"
                  placeholder="........"
                />
                <button
                  type="button"
                  class="edit-personal-info__password-toggle"
                  (click)="passwordToggleClicked.emit('confirmPassword')"
                  aria-label="Afficher ou masquer la confirmation du mot de passe"
                >
                  @if (showPasswords().confirmPassword) {
                    <lucide-icon [img]="eyeOffIcon" [size]="15" />
                  } @else {
                    <lucide-icon [img]="eyeIcon" [size]="15" />
                  }
                </button>
              </app-edit-personal-info-input-wrapper>

              @if (passwordMatchState() === 'mismatch') {
                <p class="edit-personal-info__match-text edit-personal-info__match-text--error">
                  Les mots de passe ne correspondent pas.
                </p>
              }

              @if (passwordMatchState() === 'match' && form().controls.newPassword.value.length > 0) {
                <p class="edit-personal-info__match-text edit-personal-info__match-text--success">
                  Les mots de passe correspondent.
                </p>
              }
            </app-edit-personal-info-field>

            @if (passwordError(); as errorMessage) {
              <div class="edit-personal-info__feedback edit-personal-info__feedback--error">
                <lucide-icon [img]="alertCircleIcon" [size]="15" />
                <p class="edit-personal-info__feedback-text">{{ errorMessage }}</p>
              </div>
            }

            @if (passwordSuccess()) {
              <div class="edit-personal-info__feedback edit-personal-info__feedback--success">
                <lucide-icon [img]="checkCircleIcon" [size]="15" />
                <p class="edit-personal-info__feedback-text">Mot de passe mis &agrave; jour avec succ&egrave;s.</p>
              </div>
            }
          </div>
        </section>

        <div class="edit-personal-info__actions">
          <button
            type="submit"
            class="edit-personal-info__save-btn"
            [class.edit-personal-info__save-btn--saving]="isSaving()"
            [disabled]="isSaving()"
          >
            @if (isSaving()) {
              Enregistrement&hellip;
            } @else {
              Enregistrer les modifications
            }
          </button>

          <button
            type="button"
            class="edit-personal-info__cancel-btn"
            (click)="cancelClicked.emit()"
          >
            Annuler
          </button>
        </div>

        <aside class="edit-personal-info__notice" aria-label="Protection des donnees">
          <p>
            <strong>Protection des donn&eacute;es :</strong> Vos informations personnelles sont chiffr&eacute;es et
            s&eacute;curis&eacute;es conform&eacute;ment au RGPD.
          </p>
        </aside>
      </form>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100%;
      }

      .edit-personal-info {
        min-height: 100%;
        background: #f8fffe;
      }

      .edit-personal-info__header {
        position: sticky;
        top: 0;
        z-index: 10;
        background: #ffffff;
        border-bottom: 1px solid #e5e7eb;
        padding: 24px 20px 16px;
      }

      .edit-personal-info__header-row {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 4px;
      }

      .edit-personal-info__header-row h2 {
        margin: 0;
        color: #111827;
        font-size: 20px;
        font-weight: 500;
      }

      .edit-personal-info__back-btn {
        width: 32px;
        height: 32px;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: #374151;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: background-color 0.2s ease;
      }

      .edit-personal-info__content {
        padding: 20px 20px 40px;
        display: grid;
        gap: 24px;
      }

      .edit-personal-info__section {
        display: block;
      }

      .edit-personal-info__card {
        background: #ffffff;
        border: 1px solid #e5e7eb;
        border-radius: 16px;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        padding: 16px;
        display: grid;
        gap: 16px;
      }

      .edit-personal-info__two-columns {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }

      .edit-personal-info__input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: #111827;
        font-size: 14px;
        font-family: inherit;
      }

      .edit-personal-info__input::placeholder {
        color: #9ca3af;
      }

      .edit-personal-info__plain-input {
        padding: 10px 12px;
        background: #f9fafb;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        transition: border-color 0.2s ease, background-color 0.2s ease;
      }

      .edit-personal-info__plain-input:focus-within {
        border-color: #0ea5a4;
        background: #ffffff;
      }

      .edit-personal-info__password-toggle {
        border: none;
        background: transparent;
        color: #9ca3af;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: color 0.2s ease;
      }

      .edit-personal-info__divider {
        border-top: 1px solid #f3f4f6;
      }

      .edit-personal-info__strength {
        margin-top: 8px;
      }

      .edit-personal-info__strength-track {
        height: 6px;
        border-radius: 999px;
        background: #f3f4f6;
        overflow: hidden;
      }

      .edit-personal-info__strength-fill {
        height: 100%;
        border-radius: 999px;
        transition: width 0.3s ease;
      }

      .edit-personal-info__strength-text {
        margin: 4px 0 0;
        font-size: 11px;
      }

      .edit-personal-info__match-text {
        margin: 4px 0 0;
        font-size: 11px;
      }

      .edit-personal-info__match-text--error {
        color: #dc2626;
      }

      .edit-personal-info__match-text--success {
        color: #0ea5a4;
      }

      .edit-personal-info__feedback {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        border-radius: 12px;
        padding: 12px;
      }

      .edit-personal-info__feedback--error {
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #dc2626;
      }

      .edit-personal-info__feedback--success {
        background: #f0fdfa;
        border: 1px solid #99f6e4;
        color: #0ea5a4;
      }

      .edit-personal-info__feedback-text {
        margin: 0;
        font-size: 13px;
        line-height: 1.4;
      }

      .edit-personal-info__actions {
        display: grid;
        gap: 12px;
      }

      .edit-personal-info__save-btn,
      .edit-personal-info__cancel-btn {
        width: 100%;
        border-radius: 12px;
        padding: 14px;
        font-size: 15px;
        transition: all 0.2s ease;
      }

      .edit-personal-info__save-btn {
        border: none;
        background: #0ea5a4;
        color: #ffffff;
      }

      .edit-personal-info__save-btn--saving {
        background: #0b8c8b;
        color: rgba(255, 255, 255, 0.7);
      }

      .edit-personal-info__cancel-btn {
        border: 1px solid #e5e7eb;
        background: #ffffff;
        color: #374151;
      }

      .edit-personal-info__notice {
        margin-top: 16px;
        padding: 16px;
        border: 1px solid #dbeafe;
        border-radius: 12px;
        background: #eff6ff;
      }

      .edit-personal-info__notice p {
        margin: 0;
        color: #2563eb;
        font-size: 12px;
        line-height: 1.6;
      }

      button {
        cursor: pointer;
      }

      button:focus-visible,
      input:focus-visible {
        outline: 2px solid #0ea5a4;
        outline-offset: 1px;
      }

      @media (hover: hover) {
        .edit-personal-info__back-btn:hover,
        .edit-personal-info__cancel-btn:hover {
          background: #f9fafb;
        }

        .edit-personal-info__save-btn:not(:disabled):hover {
          background: #0b8c8b;
        }

        .edit-personal-info__password-toggle:hover {
          color: #6b7280;
        }
      }

      .edit-personal-info__back-btn:active {
        background: #e5e7eb;
      }

      .edit-personal-info__save-btn:not(:disabled):active,
      .edit-personal-info__cancel-btn:active {
        transform: scale(0.98);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditPersonalInfoFormComponent {
  readonly form = input.required<FormGroup<EditPersonalInfoFormControls>>();
  readonly isSaving = input<boolean>(false);
  readonly passwordError = input<string | null>(null);
  readonly passwordSuccess = input<boolean>(false);
  readonly showPasswords = input.required<PasswordVisibilityState>();
  readonly passwordStrength = input<PasswordStrength | null>(null);
  readonly passwordMatchState = input<'none' | 'match' | 'mismatch'>('none');
  readonly confirmBorderColor = input<string | null>(null);

  readonly saveClicked = output<void>();
  readonly cancelClicked = output<void>();
  readonly passwordToggleClicked = output<PasswordField>();

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly userIcon = User;
  protected readonly mailIcon = Mail;
  protected readonly phoneIcon = Phone;
  protected readonly calendarIcon = Calendar;
  protected readonly mapPinIcon = MapPin;
  protected readonly lockIcon = Lock;
  protected readonly eyeIcon = Eye;
  protected readonly eyeOffIcon = EyeOff;
  protected readonly alertCircleIcon = AlertCircle;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly shieldCheckIcon = ShieldCheck;
  protected readonly contactIcon = Contact;
  protected readonly homeIcon = Home;
}
