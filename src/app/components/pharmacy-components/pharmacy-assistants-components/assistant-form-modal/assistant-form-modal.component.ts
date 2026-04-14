import {
  ChangeDetectionStrategy, Component, computed,
  effect, inject, input, output
} from '@angular/core';
import {
  FormBuilder, FormControl, ReactiveFormsModule, Validators
} from '@angular/forms';
import {
  Assistant,
  ALL_PERMISSIONS,
  Permission
} from '../../../../../core/pharmacy/assistants/models/assistant.model';
import { AssistantFormValue } from '../../../../../core/pharmacy/assistants/models/assistant-form.model';

interface AssistantForm {
  nom: FormControl<string>;
  prenom: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
  isActive: FormControl<boolean>;
}

// Gère le formulaire d'invitation et de modification d'un assistant.
@Component({
  selector: 'app-assistant-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './assistant-form-modal.component.html',
  styleUrl: './assistant-form-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantFormModalComponent {
  private readonly fb = inject(FormBuilder);

  readonly visible = input.required<boolean>();
  readonly assistant = input<Assistant | null>(null);
  readonly isNew = input.required<boolean>();
  readonly saved = output<AssistantFormValue>();
  readonly cancelled = output<void>();

  readonly allPermissions = ALL_PERMISSIONS;

  // Les permissions sont gérées à part pour garder un contrôle simple sur le UI.
  selectedPermissions: Permission[] = [];
  permissionError = false;

  readonly form = this.fb.group<AssistantForm>({
    nom: this.fb.nonNullable.control('', Validators.required),
    prenom: this.fb.nonNullable.control('', Validators.required),
    email: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
    phone: this.fb.nonNullable.control('', Validators.required),
    isActive: this.fb.nonNullable.control(true),
  });

  // Adapte le titre selon le mode création ou modification.
  readonly modalTitle = computed(() =>
    this.isNew() ? 'Inviter un assistant' : 'Modifier l assistant'
  );

  // Adapte le libellé du bouton principal.
  readonly submitLabel = computed(() =>
    this.isNew() ? 'Envoyer l invitation' : 'Enregistrer'
  );

  constructor() {
    effect(() => {
      const visible = this.visible();
      const ast = this.assistant();
      const isNew = this.isNew();

      if (!visible) return;

      this.permissionError = false;

      if (isNew || !ast) {
        this.form.reset({
          nom: '',
          prenom: '',
          email: '',
          phone: '',
          isActive: true,
        });

        this.selectedPermissions = [];
        return;
      }

      this.form.reset({
        nom: ast.nom,
        prenom: ast.prenom,
        email: ast.email,
        phone: ast.phone,
        isActive: ast.status === 'ACTIVE',
      });

      this.selectedPermissions = [...ast.permissions];
    });
  }

  // Vérifie si une permission est déjà cochée.
  hasPermission(key: Permission): boolean {
    return this.selectedPermissions.includes(key);
  }

  // Ajoute ou retire une permission de la sélection courante.
  togglePermission(key: Permission): void {
    if (this.hasPermission(key)) {
      this.selectedPermissions = this.selectedPermissions.filter((permission) => permission !== key);
    } else {
      this.selectedPermissions = [...this.selectedPermissions, key];
    }

    if (this.selectedPermissions.length > 0) {
      this.permissionError = false;
    }
  }

  // Vérifie si un champ doit afficher son état invalide.
  isInvalid(field: keyof AssistantForm): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  // Valide le formulaire puis émet les données vers la page.
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.selectedPermissions.length === 0) {
      this.permissionError = true;
      return;
    }

    const raw = this.form.getRawValue();

    const payload: AssistantFormValue = {
      nom: raw.nom.trim(),
      prenom: raw.prenom.trim(),
      email: raw.email.trim(),
      phone: raw.phone.trim(),
      permissions: [...this.selectedPermissions],
    };

    if (!this.isNew()) {
      payload.isActive = raw.isActive;
    }

    this.saved.emit(payload);
  }

  // Ferme le modal sans enregistrer.
  onCancel(): void {
    this.cancelled.emit();
  }
}