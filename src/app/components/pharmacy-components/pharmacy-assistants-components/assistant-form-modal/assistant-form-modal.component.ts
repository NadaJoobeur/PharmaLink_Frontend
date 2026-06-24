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
  permissionReservations: FormControl<boolean>;
  permissionStock: FormControl<boolean>;
  permissionApprovisionnements: FormControl<boolean>;
  permissionNotifications: FormControl<boolean>;
  permissionReclamations: FormControl<boolean>;
}

// Gere le formulaire d'invitation et de modification d'un assistant.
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
  readonly canEditStatus = computed(() =>
    !this.isNew() && this.assistant()?.status !== 'EN_ATTENTE_ACTIVATION'
  );

  permissionError = false;

  readonly form = this.fb.group<AssistantForm>({
    nom: this.fb.nonNullable.control('', Validators.required),
    prenom: this.fb.nonNullable.control('', Validators.required),
    email: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
    phone: this.fb.nonNullable.control('', Validators.required),
    isActive: this.fb.nonNullable.control(true),
    permissionReservations: this.fb.nonNullable.control(false),
    permissionStock: this.fb.nonNullable.control(false),
    permissionApprovisionnements: this.fb.nonNullable.control(false),
    permissionNotifications: this.fb.nonNullable.control(false),
    permissionReclamations: this.fb.nonNullable.control(false),
  });

  // Adapte le titre selon le mode creation ou modification.
  readonly modalTitle = computed(() =>
    this.isNew() ? 'Inviter un assistant' : 'Modifier l\'assistant'
  );

  // Adapte le libelle du bouton principal.
  readonly submitLabel = computed(() =>
    this.isNew() ? 'Envoyer l\'invitation' : 'Enregistrer'
  );

  constructor() {
    effect(() => {
      const visible = this.visible();
      const ast = this.assistant();
      const isNew = this.isNew();

      if (!visible) return;

      this.permissionError = false;

      if (isNew || !ast) {
        this.enableCreateFields();

        this.form.reset({
          nom: '',
          prenom: '',
          email: '',
          phone: '',
          isActive: true,
          permissionReservations: false,
          permissionStock: false,
          permissionApprovisionnements: false,
          permissionNotifications: false,
          permissionReclamations: false,
        });
        return;
      }

      this.enableEditFields();

      this.form.reset({
        nom: ast.nom,
        prenom: ast.prenom,
        email: ast.email,
        phone: ast.phone,
        isActive: ast.status === 'ACTIF',
        permissionReservations: ast.permissions.includes('reservations'),
        permissionStock: ast.permissions.includes('stock'),
        permissionApprovisionnements: ast.permissions.includes('approvisionnements'),
        permissionNotifications: ast.permissions.includes('notifications'),
        permissionReclamations: ast.permissions.includes('reclamations'),
      });
    });
  }

  // Verifie si un champ doit afficher son etat invalide.
  isInvalid(field: keyof AssistantForm): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  // Valide le formulaire puis emet les donnees vers la page.
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const selectedPermissions = this.extractPermissions();

    if (selectedPermissions.length === 0) {
      this.permissionError = true;
      return;
    }

    const raw = this.form.getRawValue();

    const payload: AssistantFormValue = {
      nom: raw.nom.trim(),
      prenom: raw.prenom.trim(),
      email: raw.email.trim(),
      phone: raw.phone.trim(),
      permissions: selectedPermissions,
    };

    if (this.canEditStatus()) {
      payload.isActive = raw.isActive;
    }

    this.saved.emit(payload);
  }

  // Ferme le modal sans enregistrer.
  onCancel(): void {
    this.cancelled.emit();
  }

  // Active tous les champs utiles pendant la creation.
  private enableCreateFields(): void {
    this.form.controls.nom.enable({ emitEvent: false });
    this.form.controls.prenom.enable({ emitEvent: false });
    this.form.controls.email.enable({ emitEvent: false });
    this.form.controls.phone.enable({ emitEvent: false });
  }

  // Autorise l edition metier mais garde l email fige pendant la modification.
  private enableEditFields(): void {
    this.form.controls.nom.enable({ emitEvent: false });
    this.form.controls.prenom.enable({ emitEvent: false });
    this.form.controls.email.disable({ emitEvent: false });
    this.form.controls.phone.enable({ emitEvent: false });
  }

  // Convertit les cases cochees en tableau de permissions metier.
  private extractPermissions(): Permission[] {
    const raw = this.form.getRawValue();
    const permissions: Permission[] = [];

    if (raw.permissionReservations) {
      permissions.push('reservations');
    }

    if (raw.permissionStock) {
      permissions.push('stock');
    }

    if (raw.permissionApprovisionnements) {
      permissions.push('approvisionnements');
    }

    if (raw.permissionNotifications) {
      permissions.push('notifications');
    }

    if (raw.permissionReclamations) {
      permissions.push('reclamations');
    }

    return permissions;
  }
}
