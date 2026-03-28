# Plan d'implémentation — CRUD Utilisateurs (Admin)

> **Objectif** : Ajouter les opérations Créer / Modifier / Supprimer sur la page `admin/users`, pour **tous** les types d'utilisateurs (`patient`, `pharmacien`, `assistant`, `admin`). Toutes les modifications doivent respecter la charte graphique existante (couleurs, typographie Inter, labels en français) et les règles Angular 18 fournies.

---

## 0 — Références du projet existant

| Couche | Fichier |
|---|---|
| Modèle utilisateur | `src/app/core/admin/models/user.model.ts` |
| Modèle filtres | `src/app/core/admin/models/user-management.model.ts` |
| Repository | `src/app/core/admin/repositories/user-management.repository.ts` |
| Service | `src/app/core/admin/services/user-management.service.ts` |
| Facade | `src/app/core/admin/facades/user-management.facade.ts` |
| Page (smart) | `src/app/pages/admin/user-management/user-management-page.component.ts` |
| Tableau (dumb) | `src/app/pages/admin/user-management/components/user-table.component.ts` |
| Liste mobile (dumb) | `src/app/pages/admin/user-management/components/user-mobile-list.component.ts` |
| Cartes résumé (dumb) | `src/app/pages/admin/user-management/components/user-summary-cards.component.ts` |
| Données fictives | `src/app/core/admin/data/admin-mock.data.ts` |
| Modale confirmation | `src/app/shared/components/admin/admin-confirm-modal/` |
| Validateurs | `src/app/shared/validators/password-strength.validator.ts`, `password-match.validator.ts` |
| Variables CSS globales | `src/styles.scss` (`:root`) |

### Charte graphique à respecter

| Token | Valeur |
|---|---|
| `--primary` | `#0ea5a4` (teal) |
| `--secondary` | `#2563eb` (bleu) |
| `--danger` | `#dc2626` |
| `--warning` | `#d97706` |
| `--success` | `#16a34a` |
| `--background` | `#f9fafb` |
| `--foreground` | `#111827` |
| `--card` | `#ffffff` |
| `--border` | `#e5e7eb` |
| `--muted-foreground` | `#6b7280` |
| `--radius` | `0.75rem` |
| Font | `'Inter', sans-serif` |
| Langue | **Français** partout (labels, placeholders, messages) |

---

## 1 — Étendre le modèle `UserRole`

### Fichier : `src/app/core/admin/models/user.model.ts`

Remplacer :

```ts
export type UserRole = 'pharmacien' | 'patient';
```

Par :

```ts
export type UserRole = 'patient' | 'pharmacien' | 'assistant' | 'admin';
```

Ajouter un DTO pour la création/modification :

```ts
export interface CreateUserPayload {
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly password: string;
  readonly role: UserRole;
}

export interface UpdateUserPayload {
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly role: UserRole;
}
```

---

## 2 — Mettre à jour les constantes de filtres et labels

### Fichier : `src/app/core/admin/models/user-management.model.ts`

Remplacer le type `UserRoleFilter` :

```ts
export type UserRoleFilter = UserRole | 'all';
```

Remplacer `USER_ROLE_LABELS` :

```ts
export const USER_ROLE_LABELS: Readonly<Record<UserRole, string>> = {
  patient: 'Patient',
  pharmacien: 'Pharmacien',
  assistant: 'Assistant',
  admin: 'Admin'
};
```

Remplacer `USER_ROLE_FILTER_OPTIONS` :

```ts
export const USER_ROLE_FILTER_OPTIONS: ReadonlyArray<UserRoleFilterOption> = [
  { value: 'all', label: 'Tous' },
  { value: 'patient', label: 'Patients' },
  { value: 'pharmacien', label: 'Pharmaciens' },
  { value: 'assistant', label: 'Assistants' },
  { value: 'admin', label: 'Admins' }
];
```

Ajouter un tableau pour le dropdown du formulaire :

```ts
export interface UserRoleOption {
  readonly value: UserRole;
  readonly label: string;
}

export const USER_ROLE_OPTIONS: ReadonlyArray<UserRoleOption> = [
  { value: 'patient', label: 'Patient' },
  { value: 'pharmacien', label: 'Pharmacien' },
  { value: 'assistant', label: 'Assistant' },
  { value: 'admin', label: 'Admin' }
];
```

---

## 3 — Mettre à jour le type guard dans la page

### Fichier : `src/app/pages/admin/user-management/user-management-page.component.ts`

La fonction `isUserRoleFilter` en bas du fichier doit être mise à jour :

```ts
function isUserRoleFilter(value: string): value is UserRoleFilter {
  return value === 'all' || value === 'patient' || value === 'pharmacien' || value === 'assistant' || value === 'admin';
}
```

---

## 4 — Mettre à jour le `counts` dans la facade

### Fichier : `src/app/core/admin/facades/user-management.facade.ts`

Le computed `counts` doit inclure les nouveaux rôles :

```ts
readonly counts = computed(() => {
  const users = this.usersState();
  return {
    all: users.length,
    patient: users.filter((u) => u.role === 'patient').length,
    pharmacien: users.filter((u) => u.role === 'pharmacien').length,
    assistant: users.filter((u) => u.role === 'assistant').length,
    admin: users.filter((u) => u.role === 'admin').length
  };
});
```

---

## 5 — Ajouter les opérations CRUD au Repository

### Fichier : `src/app/core/admin/repositories/user-management.repository.ts`

Ajouter les imports de `CreateUserPayload` et `UpdateUserPayload` depuis `user.model.ts`.

Ajouter ces 3 méthodes (mock local, sans vrai backend) :

```ts
createUser(users: ReadonlyArray<AppUser>, payload: CreateUserPayload): Observable<ReadonlyArray<AppUser>> {
  const newUser: AppUser = {
    id: 'u-' + Date.now(),
    prenom: payload.prenom,
    nom: payload.nom,
    email: payload.email,
    role: payload.role,
    createdAt: new Date().toISOString().slice(0, 10),
    isActive: true
  };
  return of([...users, newUser]);
}

updateUser(users: ReadonlyArray<AppUser>, id: string, payload: UpdateUserPayload): Observable<ReadonlyArray<AppUser>> {
  return of(
    users.map((u) =>
      u.id === id ? { ...u, prenom: payload.prenom, nom: payload.nom, email: payload.email, role: payload.role } : u
    )
  );
}

deleteUser(users: ReadonlyArray<AppUser>, id: string): Observable<ReadonlyArray<AppUser>> {
  return of(users.filter((u) => u.id !== id));
}
```

---

## 6 — Ajouter les opérations CRUD au Service

### Fichier : `src/app/core/admin/services/user-management.service.ts`

Ajouter les imports nécessaires, puis ces méthodes :

```ts
createUser(users: ReadonlyArray<AppUser>, payload: CreateUserPayload): Observable<ReadonlyArray<AppUser>> {
  return this.repository.createUser(users, payload).pipe(catchError(() => of(users)));
}

updateUser(users: ReadonlyArray<AppUser>, id: string, payload: UpdateUserPayload): Observable<ReadonlyArray<AppUser>> {
  return this.repository.updateUser(users, id, payload).pipe(catchError(() => of(users)));
}

deleteUser(users: ReadonlyArray<AppUser>, id: string): Observable<ReadonlyArray<AppUser>> {
  return this.repository.deleteUser(users, id).pipe(catchError(() => of(users)));
}
```

---

## 7 — Ajouter les opérations CRUD à la Facade

### Fichier : `src/app/core/admin/facades/user-management.facade.ts`

Importer `CreateUserPayload`, `UpdateUserPayload`.

Ajouter un signal pour la modale (état ouvert, mode, user sélectionné) :

```ts
private readonly modalState = signal<{
  open: boolean;
  mode: 'create' | 'edit';
  user: AppUser | null;
}>({ open: false, mode: 'create', user: null });

readonly modal = computed(() => this.modalState());
```

Ajouter un signal pour la suppression :

```ts
private readonly deleteConfirmState = signal<{ open: boolean; userId: string | null }>({ open: false, userId: null });
readonly deleteConfirm = computed(() => this.deleteConfirmState());
```

Ajouter un signal pour les messages de succès :

```ts
private readonly successState = signal<string | null>(null);
readonly success = computed(() => this.successState());

clearSuccess(): void {
  this.successState.set(null);
}
```

Ajouter les méthodes d'ouverture/fermeture de modale :

```ts
openCreateModal(): void {
  this.modalState.set({ open: true, mode: 'create', user: null });
}

openEditModal(user: AppUser): void {
  this.modalState.set({ open: true, mode: 'edit', user });
}

closeModal(): void {
  this.modalState.set({ open: false, mode: 'create', user: null });
}
```

Méthodes CRUD :

```ts
createUser(payload: CreateUserPayload): void {
  this.loadingState.set(true);
  this.errorState.set(null);
  this.service
    .createUser(this.usersState(), payload)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe((users) => {
      this.usersState.set(users);
      this.loadingState.set(false);
      this.modalState.set({ open: false, mode: 'create', user: null });
      this.successState.set('Utilisateur créé avec succès');
    });
}

updateUser(id: string, payload: UpdateUserPayload): void {
  this.loadingState.set(true);
  this.errorState.set(null);
  this.service
    .updateUser(this.usersState(), id, payload)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe((users) => {
      this.usersState.set(users);
      this.loadingState.set(false);
      this.modalState.set({ open: false, mode: 'create', user: null });
      this.successState.set('Utilisateur modifié avec succès');
    });
}

openDeleteConfirm(userId: string): void {
  this.deleteConfirmState.set({ open: true, userId });
}

closeDeleteConfirm(): void {
  this.deleteConfirmState.set({ open: false, userId: null });
}

confirmDelete(): void {
  const userId = this.deleteConfirmState().userId;
  if (!userId) return;
  this.loadingState.set(true);
  this.errorState.set(null);
  this.service
    .deleteUser(this.usersState(), userId)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe((users) => {
      this.usersState.set(users);
      this.loadingState.set(false);
      this.deleteConfirmState.set({ open: false, userId: null });
      this.successState.set('Utilisateur supprimé avec succès');
    });
}
```

---

## 8 — Créer le composant formulaire (modale) — `UserFormModalComponent`

### Fichiers à créer (dans `src/app/pages/admin/user-management/components/`) :

- `user-form-modal.component.ts`
- `user-form-modal.component.html`
- `user-form-modal.component.scss`

### `user-form-modal.component.ts`

```ts
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { LucideAngularModule, X } from 'lucide-angular';

import { AppUser, CreateUserPayload, UpdateUserPayload, UserRole } from '../../../../core/admin/models/user.model';
import { USER_ROLE_OPTIONS } from '../../../../core/admin/models/user-management.model';
import { passwordStrengthValidator } from '../../../../shared/validators/password-strength.validator';

interface UserFormControls {
  prenom: FormControl<string>;
  nom: FormControl<string>;
  email: FormControl<string>;
  password: FormControl<string>;
  role: FormControl<UserRole>;
}

@Component({
  selector: 'app-user-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  templateUrl: './user-form-modal.component.html',
  styleUrl: './user-form-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserFormModalComponent {
  private readonly fb = inject(FormBuilder);
  readonly closeIcon = X;
  readonly roleOptions = USER_ROLE_OPTIONS;

  readonly visible = input<boolean>(false);
  readonly mode = input<'create' | 'edit'>('create');
  readonly user = input<AppUser | null>(null);

  readonly cancel = output<void>();
  readonly create = output<CreateUserPayload>();
  readonly update = output<UpdateUserPayload>();

  readonly isEdit = computed(() => this.mode() === 'edit');
  readonly modalTitle = computed(() => this.isEdit() ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur');
  readonly submitLabel = computed(() => this.isEdit() ? 'Enregistrer' : 'Créer');

  readonly form: FormGroup<UserFormControls> = this.fb.group<UserFormControls>({
    prenom: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    nom: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: this.fb.control('', { nonNullable: true, validators: [Validators.required, passwordStrengthValidator] }),
    role: this.fb.control<UserRole>('patient', { nonNullable: true, validators: [Validators.required] })
  });

  constructor() {
    effect(() => {
      const currentUser = this.user();
      const currentMode = this.mode();
      if (this.visible()) {
        this.form.reset();
        if (currentMode === 'edit' && currentUser) {
          this.form.patchValue({
            prenom: currentUser.prenom,
            nom: currentUser.nom,
            email: currentUser.email,
            role: currentUser.role
          });
          this.form.controls.password.clearValidators();
          this.form.controls.password.updateValueAndValidity();
        } else {
          this.form.controls.password.setValidators([Validators.required, passwordStrengthValidator]);
          this.form.controls.password.updateValueAndValidity();
        }
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    if (this.isEdit()) {
      this.update.emit({ prenom: v.prenom, nom: v.nom, email: v.email, role: v.role });
    } else {
      this.create.emit({ prenom: v.prenom, nom: v.nom, email: v.email, password: v.password, role: v.role });
    }
  }
}
```

### `user-form-modal.component.html`

```html
@if (visible()) {
  <div class="user-form-modal__backdrop" role="dialog" aria-modal="true" aria-labelledby="user-form-modal-title">
    <div class="user-form-modal__panel">
      <header class="user-form-modal__header">
        <h3 id="user-form-modal-title">{{ modalTitle() }}</h3>
        <button type="button" class="user-form-modal__close-btn" aria-label="Fermer" (click)="cancel.emit()">
          <lucide-icon [img]="closeIcon" [size]="18" />
        </button>
      </header>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="user-form-modal__form">
        <div class="user-form-modal__field">
          <label for="user-prenom">Prénom</label>
          <input id="user-prenom" type="text" formControlName="prenom" placeholder="Entrez le prénom" />
          @if (form.controls.prenom.touched && form.controls.prenom.invalid) {
            <small class="user-form-modal__error">Le prénom est requis (min. 2 caractères)</small>
          }
        </div>

        <div class="user-form-modal__field">
          <label for="user-nom">Nom</label>
          <input id="user-nom" type="text" formControlName="nom" placeholder="Entrez le nom" />
          @if (form.controls.nom.touched && form.controls.nom.invalid) {
            <small class="user-form-modal__error">Le nom est requis (min. 2 caractères)</small>
          }
        </div>

        <div class="user-form-modal__field">
          <label for="user-email">Email</label>
          <input id="user-email" type="email" formControlName="email" placeholder="exemple@mail.com" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <small class="user-form-modal__error">Un email valide est requis</small>
          }
        </div>

        @if (!isEdit()) {
          <div class="user-form-modal__field">
            <label for="user-password">Mot de passe</label>
            <input id="user-password" type="password" formControlName="password" placeholder="Mot de passe sécurisé" />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <small class="user-form-modal__error">Min. 8 caractères, 1 majuscule, 1 minuscule, 1 chiffre, 1 caractère spécial</small>
            }
          </div>
        }

        <div class="user-form-modal__field">
          <label for="user-role">Rôle</label>
          <select id="user-role" formControlName="role">
            @for (opt of roleOptions; track opt.value) {
              <option [value]="opt.value">{{ opt.label }}</option>
            }
          </select>
        </div>

        <div class="user-form-modal__actions">
          <button type="button" class="user-form-modal__btn user-form-modal__btn--secondary" (click)="cancel.emit()">
            Annuler
          </button>
          <button type="submit" class="user-form-modal__btn user-form-modal__btn--primary">
            {{ submitLabel() }}
          </button>
        </div>
      </form>
    </div>
  </div>
}
```

### `user-form-modal.component.scss`

Utiliser le même patron que `admin-confirm-modal` pour le backdrop et le panel. Adapter :

```scss
.user-form-modal__backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgb(0 0 0 / 40%);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
}

.user-form-modal__panel {
  width: min(480px, 100%);
  border-radius: 16px;
  background: #ffffff;
  padding: 24px;
  max-height: 90vh;
  overflow-y: auto;
}

.user-form-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.user-form-modal__header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
}

.user-form-modal__close-btn {
  background: transparent;
  border: 0;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 8px;
}

.user-form-modal__close-btn:hover {
  background: #f3f4f6;
}

.user-form-modal__form {
  display: grid;
  gap: 16px;
}

.user-form-modal__field {
  display: grid;
  gap: 6px;
}

.user-form-modal__field label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.user-form-modal__field input,
.user-form-modal__field select {
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-size: 13px;
  font-family: 'Inter', sans-serif;
  color: #111827;
  background: #ffffff;
  outline: none;
  transition: border-color 0.2s ease;
}

.user-form-modal__field input:focus,
.user-form-modal__field select:focus {
  border-color: #0ea5a4;
  box-shadow: 0 0 0 3px rgb(14 165 164 / 10%);
}

.user-form-modal__error {
  font-size: 11px;
  color: #dc2626;
  font-weight: 500;
}

.user-form-modal__actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.user-form-modal__btn {
  flex: 1;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid transparent;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
}

.user-form-modal__btn--secondary {
  color: #4b5563;
  border-color: #e5e7eb;
  background: #ffffff;
}

.user-form-modal__btn--secondary:hover {
  background: #f9fafb;
}

.user-form-modal__btn--primary {
  color: #ffffff;
  background: #0ea5a4;
}

.user-form-modal__btn--primary:hover {
  background: #0d9488;
}
```

---

## 9 — Ajouter les boutons Modifier / Supprimer au tableau

### Fichier : `src/app/pages/admin/user-management/components/user-table.component.ts`

Importer les icônes `Pencil`, `Trash2` de `lucide-angular`. Ajouter :

```ts
readonly pencilIcon = Pencil;
readonly trashIcon = Trash2;
readonly edit = output<AppUser>();
readonly delete = output<string>();
```

### Fichier : `src/app/pages/admin/user-management/components/user-table.component.html`

Dans le `<thead>`, la colonne `ACTION` existe déjà — aucun changement.

Dans le `<tbody>`, remplacer le contenu de la cellule `<td>` d'action (la dernière `<td>`) par :

```html
<td class="user-table__cell--center">
  <div class="user-table__actions">
    <button type="button" class="user-table__action-btn user-table__action-btn--edit" title="Modifier" aria-label="Modifier l'utilisateur" (click)="edit.emit(user)">
      <lucide-icon [img]="pencilIcon" [size]="15" />
    </button>
    <button type="button" class="user-table__action-btn user-table__action-btn--delete" title="Supprimer" aria-label="Supprimer l'utilisateur" (click)="delete.emit(user.id)">
      <lucide-icon [img]="trashIcon" [size]="15" />
    </button>
    <button type="button" class="user-table__toggle-btn" [class.user-table__toggle-btn--active]="user.isActive" [title]="user.isActive ? 'Désactiver' : 'Activer'" [attr.aria-label]="user.isActive ? 'Désactiver l utilisateur' : 'Activer l utilisateur'" (click)="toggle.emit(user.id)">
      @if (user.isActive) {
        <lucide-icon [img]="toggleRightIcon" [size]="20" />
      } @else {
        <lucide-icon [img]="toggleLeftIcon" [size]="20" />
      }
    </button>
  </div>
</td>
```

### Fichier : `src/app/pages/admin/user-management/components/user-table.component.scss`

Ajouter les styles pour les rôles `assistant` et `admin`, et les boutons d'action :

```scss
.user-table__role-badge--assistant {
  background: #fef3c7;
  color: #92400e;
}

.user-table__role-badge--admin {
  background: #fce7f3;
  color: #9d174d;
}

.user-table__actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.user-table__action-btn {
  border: 0;
  border-radius: 8px;
  background: transparent;
  padding: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.user-table__action-btn--edit {
  color: #2563eb;
}

.user-table__action-btn--edit:hover {
  background: #dbeafe;
}

.user-table__action-btn--delete {
  color: #dc2626;
}

.user-table__action-btn--delete:hover {
  background: #fee2e2;
}
```

Mettre à jour `getRoleClass` dans **user-table.component.ts** :

```ts
getRoleClass(role: AppUser['role']): string {
  return `user-table__role-badge--${role}`;
}
```

---

## 10 — Ajouter les boutons Modifier / Supprimer à la liste mobile

### Fichier : `src/app/pages/admin/user-management/components/user-mobile-list.component.ts`

Importer `Pencil`, `Trash2`. Ajouter :

```ts
readonly pencilIcon = Pencil;
readonly trashIcon = Trash2;
readonly edit = output<AppUser>();
readonly delete = output<string>();
```

Mettre à jour `getRoleClass` pour utiliser le pattern dynamique comme le tableau.

### Fichier : `src/app/pages/admin/user-management/components/user-mobile-list.component.html`

Sous le toggle button existant, ajouter les boutons modifier/supprimer dans un wrapper flex. Adapter de la même manière que le tableau.

### Fichier : `src/app/pages/admin/user-management/components/user-mobile-list.component.scss`

Ajouter les mêmes styles de badges pour `assistant` et `admin`, et les boutons d'action (mêmes couleurs que le tableau).

---

## 11 — Mettre à jour les cartes récapitulatives

### Fichier : `src/app/pages/admin/user-management/components/user-summary-cards.component.ts`

Ajouter les inputs pour les nouveaux rôles :

```ts
readonly assistants = input.required<number>();
readonly admins = input.required<number>();
```

Importer les icônes `Headset` (assistant) et `ShieldCheck` (admin) de `lucide-angular`.

### Fichier : `src/app/pages/admin/user-management/components/user-summary-cards.component.html`

Ajouter 2 nouvelles cartes `article` pour Assistants et Admins en suivant exactement le même pattern que les cartes existantes. Utiliser des couleurs :
- Assistant : `--amber` → border `#fde68a`, icône `#d97706`
- Admin : `--pink` → border `#fbcfe8`, icône `#db2777`

### Fichier : `src/app/pages/admin/user-management/components/user-summary-cards.component.scss`

Passer la grille à `repeat(5, minmax(0, 1fr))`. Ajouter les variantes de couleur `--amber` et `--pink`. Le breakpoint mobile reste `1fr`.

---

## 12 — Ajouter le bouton "Ajouter un utilisateur" et connecter les modales à la page

### Fichier : `src/app/pages/admin/user-management/user-management-page.component.ts`

Importer `UserFormModalComponent`, `AdminConfirmModalComponent`, et les payloads.

Exposer les nouveaux signals de la facade :

```ts
readonly modal = this.facade.modal;
readonly deleteConfirm = this.facade.deleteConfirm;
readonly success = this.facade.success;
```

Ajouter les méthodes suivantes :

```ts
openCreateModal(): void { this.facade.openCreateModal(); }
openEditModal(user: AppUser): void { this.facade.openEditModal(user); }
closeModal(): void { this.facade.closeModal(); }
onCreateUser(payload: CreateUserPayload): void { this.facade.createUser(payload); }
onUpdateUser(payload: UpdateUserPayload): void {
  const userId = this.modal().user?.id;
  if (userId) { this.facade.updateUser(userId, payload); }
}
openDeleteConfirm(userId: string): void { this.facade.openDeleteConfirm(userId); }
closeDeleteConfirm(): void { this.facade.closeDeleteConfirm(); }
confirmDelete(): void { this.facade.confirmDelete(); }
clearSuccess(): void { this.facade.clearSuccess(); }
```

### Fichier : `src/app/pages/admin/user-management/user-management-page.component.html`

1. **Bouton "Ajouter"** — Insérer juste après `<app-admin-page-header>`, un `<div>` flex avec un bouton teal :

```html
<div class="users-page__toolbar">
  <button type="button" class="users-page__add-btn" (click)="openCreateModal()">
    + Ajouter un utilisateur
  </button>
</div>
```

2. **Bannière de succès** — Avant la section tableau :

```html
@if (success()) {
  <div class="users-page__success-banner" role="alert">
    {{ success() }}
    <button type="button" class="users-page__success-close" aria-label="Fermer" (click)="clearSuccess()">×</button>
  </div>
}
```

3. **Passer les outputs** `(edit)` et `(delete)` aux composants `app-user-table` et `app-user-mobile-list` :

```html
<app-user-table [users]="filteredUsers()" (toggle)="toggleUser($event)" (edit)="openEditModal($event)" (delete)="openDeleteConfirm($event)" />
```

```html
<app-user-mobile-list [users]="filteredUsers()" (toggle)="toggleUser($event)" (edit)="openEditModal($event)" (delete)="openDeleteConfirm($event)" />
```

4. **Le composant modale formulaire** — En bas du template :

```html
<app-user-form-modal
  [visible]="modal().open"
  [mode]="modal().mode"
  [user]="modal().user"
  (cancel)="closeModal()"
  (create)="onCreateUser($event)"
  (update)="onUpdateUser($event)"
/>
```

5. **La modale de confirmation de suppression** :

```html
<app-admin-confirm-modal
  [visible]="deleteConfirm().open"
  title="Supprimer l'utilisateur"
  message="Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible."
  icon="warning"
  confirmLabel="Supprimer"
  cancelLabel="Annuler"
  (cancel)="closeDeleteConfirm()"
  (confirm)="confirmDelete()"
/>
```

6. **Passer les nouveaux counts** aux summary cards :

```html
<app-user-summary-cards [all]="counts().all" [pharmacists]="counts().pharmacien" [patients]="counts().patient" [assistants]="counts().assistant" [admins]="counts().admin" />
```

### Fichier : `src/app/pages/admin/user-management/user-management-page.component.scss`

Ajouter les styles pour le bouton et la bannière :

```scss
.users-page__toolbar {
  display: flex;
  justify-content: flex-end;
}

.users-page__add-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border: 0;
  border-radius: 12px;
  background: #0ea5a4;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.users-page__add-btn:hover {
  background: #0d9488;
}

.users-page__success-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-radius: 12px;
  background: #dcfce7;
  color: #16a34a;
  font-size: 13px;
  font-weight: 500;
}

.users-page__success-close {
  background: transparent;
  border: 0;
  color: #16a34a;
  cursor: pointer;
  font-size: 18px;
  font-weight: 700;
}
```

---

## 13 — Mettre à jour les données mock

### Fichier : `src/app/core/admin/data/admin-mock.data.ts`

Ajouter 2 utilisateurs fictifs pour les nouveaux rôles :

```ts
{
  id: 'u-5',
  prenom: 'Salma',
  nom: 'Khelifi',
  email: 'salma.khelifi@mail.com',
  telephone: '24111111',
  adresse: 'Monastir',
  role: 'assistant',
  createdAt: '2026-03-01',
  isActive: true
},
{
  id: 'u-6',
  prenom: 'Mehdi',
  nom: 'Bouazizi',
  email: 'mehdi.bouazizi@mail.com',
  telephone: '25111111',
  adresse: 'Tunis',
  role: 'admin',
  createdAt: '2026-01-01',
  isActive: true
}
```

---

## 14 — Ordre d'implémentation recommandé

1. Étape 1 → Modèles et constantes (§1, §2)
2. Étape 3 → Repository (§5)
3. Étape 4 → Service (§6)
4. Étape 5 → Facade (§4, §7)
5. Étape 6 → Composant formulaire modale (§8)
6. Étape 7 → Mise à jour tableau + liste mobile + cards (§9, §10, §11)
7. Étape 8 → Connexion dans la page (§12)
8. Étape 9 → Données mock (§13)
9. Étape 10 → Type guard (§3)

---

## 15 — Plan de vérification

### Étape 1 — Compilation

Exécuter depuis le dossier `MedFinder_Frontend` :

```bash
npx ng build --configuration=development
```

Vérifier 0 erreurs de compilation.

### Étape 2 — Vérification visuelle dans le navigateur

```bash
npx ng serve
```

1. Naviguer vers `http://localhost:4200/admin/users`
2. Vérifier que les **5 cartes résumé** s'affichent (Total, Pharmaciens, Patients, Assistants, Admins)
3. Vérifier que les **filtres** incluent les 5 options (Tous, Patients, Pharmaciens, Assistants, Admins)
4. Vérifier que le bouton **"+ Ajouter un utilisateur"** est visible en haut à droite, en teal
5. Cliquer sur le bouton → la modale s'ouvre avec les champs Prénom, Nom, Email, Mot de passe, Rôle (dropdown)
6. Soumettre le formulaire vide → les erreurs de validation s'affichent en rouge
7. Remplir le formulaire et soumettre → l'utilisateur apparaît dans le tableau, bannière verte s'affiche
8. Cliquer sur l'icône crayon d'un utilisateur → la modale s'ouvre en mode édition (pas de champ mot de passe), pré-remplie
9. Modifier et soumettre → les données sont mises à jour dans le tableau
10. Cliquer sur la corbeille → modale de confirmation avec avertissement
11. Confirmer → l'utilisateur disparaît du tableau
12. Vérifier le responsive (< 768px) : la liste mobile affiche les mêmes boutons

---

## Résumé des fichiers modifiés / créés

| Action | Fichier |
|---|---|
| MODIFIER | `src/app/core/admin/models/user.model.ts` |
| MODIFIER | `src/app/core/admin/models/user-management.model.ts` |
| MODIFIER | `src/app/core/admin/repositories/user-management.repository.ts` |
| MODIFIER | `src/app/core/admin/services/user-management.service.ts` |
| MODIFIER | `src/app/core/admin/facades/user-management.facade.ts` |
| MODIFIER | `src/app/core/admin/data/admin-mock.data.ts` |
| **CRÉER** | `src/app/pages/admin/user-management/components/user-form-modal.component.ts` |
| **CRÉER** | `src/app/pages/admin/user-management/components/user-form-modal.component.html` |
| **CRÉER** | `src/app/pages/admin/user-management/components/user-form-modal.component.scss` |
| MODIFIER | `src/app/pages/admin/user-management/components/user-table.component.ts` |
| MODIFIER | `src/app/pages/admin/user-management/components/user-table.component.html` |
| MODIFIER | `src/app/pages/admin/user-management/components/user-table.component.scss` |
| MODIFIER | `src/app/pages/admin/user-management/components/user-mobile-list.component.ts` |
| MODIFIER | `src/app/pages/admin/user-management/components/user-mobile-list.component.html` |
| MODIFIER | `src/app/pages/admin/user-management/components/user-mobile-list.component.scss` |
| MODIFIER | `src/app/pages/admin/user-management/components/user-summary-cards.component.ts` |
| MODIFIER | `src/app/pages/admin/user-management/components/user-summary-cards.component.html` |
| MODIFIER | `src/app/pages/admin/user-management/components/user-summary-cards.component.scss` |
| MODIFIER | `src/app/pages/admin/user-management/user-management-page.component.ts` |
| MODIFIER | `src/app/pages/admin/user-management/user-management-page.component.html` |
| MODIFIER | `src/app/pages/admin/user-management/user-management-page.component.scss` |
