import { ChangeDetectionStrategy, Component, DestroyRef, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-legal-document',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './legal-document.component.html',
  styleUrl: './legal-document.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LegalDocumentComponent implements OnInit {

  @Output() formReady = new EventEmitter<FormGroup>();

  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  documentForm!: FormGroup;

  cnoptUploaded         = false;
  cnoptFileName         = '';
  isInvalidCnopt        = false;
  cnoptSizeError        = false;

  autorisationUploaded  = false;
  autorisationFileName  = '';
  isInvalidAutorisation = false;
  autorisationSizeError = false;

  private readonly MAX_SIZE    = 5 * 1024 * 1024;
  private readonly ALLOWED     = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

  ngOnInit(): void {
    this.documentForm = this.fb.group({
      cnopt:        [null, Validators.required],
      autorisation: [null, Validators.required]
    });

    this.formReady.emit(this.documentForm);

    this.documentForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (!value.cnopt) {
          this.cnoptUploaded = false;
          this.cnoptFileName = '';
          this.isInvalidCnopt = false;
          this.cnoptSizeError = false;
        }

        if (!value.autorisation) {
          this.autorisationUploaded = false;
          this.autorisationFileName = '';
          this.isInvalidAutorisation = false;
          this.autorisationSizeError = false;
        }
      });
  }

  onFileSelected(event: Event, type: 'cnopt' | 'autorisation'): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input.files[0];
    const isCnopt = type === 'cnopt';

    // reset
    if (isCnopt) { this.cnoptSizeError = false; this.isInvalidCnopt = false; }
    else         { this.autorisationSizeError = false; this.isInvalidAutorisation = false; }

    if (file.size > this.MAX_SIZE) {
      if (isCnopt) this.cnoptSizeError = true;
      else         this.autorisationSizeError = true;
      return;
    }

    if (!this.ALLOWED.includes(file.type)) return;

    if (isCnopt) {
      this.cnoptFileName = file.name;
      this.cnoptUploaded = true;
      this.documentForm.patchValue({ cnopt: file });
      this.documentForm.get('cnopt')?.markAsTouched();
    } else {
      this.autorisationFileName = file.name;
      this.autorisationUploaded = true;
      this.documentForm.patchValue({ autorisation: file });
      this.documentForm.get('autorisation')?.markAsTouched();
    }
  }

  markInvalid(): void {
    this.isInvalidCnopt        = !this.cnoptUploaded;
    this.isInvalidAutorisation = !this.autorisationUploaded;
  }
}