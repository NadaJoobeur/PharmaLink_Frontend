import {
  ChangeDetectionStrategy, Component, computed,
  effect, inject, input, output
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup,
         ReactiveFormsModule, Validators } from '@angular/forms';
import { Assistant, ALL_PERMISSIONS, Permission } from '../../../../models/assistant.model';
import { AssistantFormValue } from '../../../../models/assistant-form.model';

interface AssistantForm {
  nom:         FormControl<string>;
  prenom:      FormControl<string>;
  email:       FormControl<string>;
  phone:       FormControl<string>;
  isActive:    FormControl<boolean>;
}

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

  readonly visible   = input.required<boolean>();
  readonly assistant = input<Assistant | null>(null);
  readonly isNew     = input.required<boolean>();
  readonly saved     = output<AssistantFormValue>();
  readonly cancelled = output<void>();

  readonly allPermissions = ALL_PERMISSIONS;

  // permissions gérées séparément (pas dans FormGroup — tableau dynamique)
  selectedPermissions: Permission[] = ['reservations', 'notifications'];

  readonly form = this.fb.group<AssistantForm>({
    nom:    this.fb.nonNullable.control('', Validators.required),
    prenom: this.fb.nonNullable.control('', Validators.required),
    email:  this.fb.nonNullable.control('', [Validators.required, Validators.email]),
    phone:  this.fb.nonNullable.control('', Validators.required),
    isActive: this.fb.nonNullable.control(true),
  });

  readonly modalTitle  = computed(() => this.isNew() ? 'Nouvel assistant'       : 'Modifier l\'assistant');
  readonly submitLabel = computed(() => this.isNew() ? 'Créer le compte'        : 'Enregistrer');

  constructor() {
    effect(() => {
      const visible = this.visible();
      const ast     = this.assistant();
      const isNew   = this.isNew();

      if (!visible) return;

      if (isNew || !ast) {
        this.form.reset({ nom: '', prenom: '', email: '', phone: '', isActive: true });
        this.selectedPermissions = ['reservations', 'notifications'];
        return;
      }

      this.form.reset({
        nom:    ast.nom,
        prenom: ast.prenom,
        email:  ast.email,
        phone:  ast.phone,
        isActive: ast.isActive,
      });
      this.selectedPermissions = [...ast.permissions];
    });
  }

  hasPermission(key: Permission): boolean {
    return this.selectedPermissions.includes(key);
  }

  togglePermission(key: Permission): void {
    if (this.hasPermission(key)) {
      this.selectedPermissions = this.selectedPermissions.filter(p => p !== key);
    } else {
      this.selectedPermissions = [...this.selectedPermissions, key];
    }
  }

  isInvalid(field: keyof AssistantForm): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.touched || c.dirty);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.saved.emit({
      nom:         raw.nom.trim(),
      prenom:      raw.prenom.trim(),
      email:       raw.email.trim(),
      phone:       raw.phone.trim(),
      permissions: [...this.selectedPermissions],
      isActive:    raw.isActive,
    });
  }

  onCancel(): void { this.cancelled.emit(); }
}
