import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { startWith } from 'rxjs';

export interface PharmacyLegalDocumentsValue {
  cnopt: File | null;
  autorisation: File | null;
}

@Component({
  selector: 'app-pharmacy-legal-document-fields',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './pharmacy-legal-document-fields.component.html',
  styleUrl: './pharmacy-legal-document-fields.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
// Mutualise les champs d upload des documents legaux pharmacie.
export class PharmacyLegalDocumentFieldsComponent implements OnInit, OnChanges {
  @Input() title = 'Documents justificatifs';
  @Input() description =
    'Telechargez les deux documents obligatoires pour valider votre inscription';
  @Input() footerMessage =
    'Verification par notre equipe sous 24 a 48 heures';
  @Input() cnoptUploaded = false;
  @Input() autorisationUploaded = false;
  @Input() disabled = false;
  @Input() resetKey = 0;

  @Output() formReady = new EventEmitter<FormGroup>();
  @Output() documentsChange = new EventEmitter<PharmacyLegalDocumentsValue>();

  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  documentForm!: FormGroup;

  cnoptFileName = '';
  cnoptSizeError = false;
  cnoptFormatError = false;

  autorisationFileName = '';
  autorisationSizeError = false;
  autorisationFormatError = false;

  private readonly maxSize = 5 * 1024 * 1024;
  private readonly allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
  ];

  ngOnInit(): void {
    this.documentForm = this.fb.group({
      cnopt: [null, Validators.required],
      autorisation: [null, Validators.required],
    });

    if (this.disabled) {
      this.documentForm.disable({ emitEvent: false });
    }

    this.formReady.emit(this.documentForm);

    this.documentForm.valueChanges
      .pipe(
        startWith(this.documentForm.getRawValue()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((value) => {
        if (!value.cnopt) {
          this.cnoptFileName = '';
          this.cnoptSizeError = false;
          this.cnoptFormatError = false;
        }

        if (!value.autorisation) {
          this.autorisationFileName = '';
          this.autorisationSizeError = false;
          this.autorisationFormatError = false;
        }

        this.documentsChange.emit({
          cnopt: value.cnopt ?? null,
          autorisation: value.autorisation ?? null,
        });
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.documentForm) {
      return;
    }

    if (changes['disabled']) {
      if (this.disabled) {
        this.documentForm.disable({ emitEvent: false });
      } else {
        this.documentForm.enable({ emitEvent: false });
      }
    }

    if (changes['resetKey'] && !changes['resetKey'].firstChange) {
      this.documentForm.reset({
        cnopt: null,
        autorisation: null,
      });

      this.documentForm.markAsPristine();
      this.documentForm.markAsUntouched();

      this.cnoptFileName = '';
      this.cnoptSizeError = false;
      this.cnoptFormatError = false;

      this.autorisationFileName = '';
      this.autorisationSizeError = false;
      this.autorisationFormatError = false;
    }
  }

  // Traite la selection d un document.
  onFileSelected(event: Event, type: 'cnopt' | 'autorisation'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const isCnopt = type === 'cnopt';

    if (isCnopt) {
      this.cnoptSizeError = false;
      this.cnoptFormatError = false;
    } else {
      this.autorisationSizeError = false;
      this.autorisationFormatError = false;
    }

    if (file.size > this.maxSize) {
      if (isCnopt) {
        this.cnoptSizeError = true;
      } else {
        this.autorisationSizeError = true;
      }

      input.value = '';
      return;
    }

    if (!this.allowedTypes.includes(file.type)) {
      if (isCnopt) {
        this.cnoptFormatError = true;
      } else {
        this.autorisationFormatError = true;
      }

      input.value = '';
      return;
    }

    if (isCnopt) {
      this.cnoptFileName = file.name;
      this.documentForm.patchValue({ cnopt: file });
      this.documentForm.get('cnopt')?.markAsTouched();
    } else {
      this.autorisationFileName = file.name;
      this.documentForm.patchValue({ autorisation: file });
      this.documentForm.get('autorisation')?.markAsTouched();
    }
  }

  // Indique si le CNOPT est disponible ou deja present.
  protected hasCnopt(): boolean {
    return !!this.documentForm?.get('cnopt')?.value || this.cnoptUploaded;
  }

  // Indique si l autorisation est disponible ou deja presente.
  protected hasAutorisation(): boolean {
    return !!this.documentForm?.get('autorisation')?.value || this.autorisationUploaded;
  }

  // Retourne le message d affichage du nom de fichier CNOPT.
  protected resolveCnoptFileName(): string {
    if (this.cnoptFileName.trim().length > 0) {
      return this.cnoptFileName;
    }

    if (this.cnoptUploaded) {
      return 'Document deja enregistre';
    }

    return '';
  }

  // Retourne le message d affichage du nom de fichier autorisation.
  protected resolveAutorisationFileName(): string {
    if (this.autorisationFileName.trim().length > 0) {
      return this.autorisationFileName;
    }

    if (this.autorisationUploaded) {
      return 'Document deja enregistre';
    }

    return '';
  }

  // Retourne vrai si le message d erreur CNOPT doit s afficher.
  protected showCnoptRequiredError(): boolean {
    const control = this.documentForm.get('cnopt');
    return !!control && control.invalid && control.touched && !this.hasCnopt();
  }

  // Retourne vrai si le message d erreur autorisation doit s afficher.
  protected showAutorisationRequiredError(): boolean {
    const control = this.documentForm.get('autorisation');
    return !!control && control.invalid && control.touched && !this.hasAutorisation();
  }
}
