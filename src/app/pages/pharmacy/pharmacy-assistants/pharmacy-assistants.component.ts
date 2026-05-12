import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { AssistantsFacade } from './assistants.facade';
import { AssistantTableComponent } from '../../../components/pharmacy-components/pharmacy-assistants-components/assistant-table/assistant-table.component';
import { AssistantFormModalComponent } from '../../../components/pharmacy-components/pharmacy-assistants-components/assistant-form-modal/assistant-form-modal.component';
import { DeleteConfirmModalComponent } from '../../../components/pharmacy-components/pharmacy-assistants-components/delete-confirm-modal/delete-confirm-modal.component';
import { Assistant } from '../../../../core/pharmacy/assistants/models/assistant.model';
import { AssistantFormValue } from '../../../../core/pharmacy/assistants/models/assistant-form.model';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';

@Component({
  selector: 'app-pharmacy-assistants',
  standalone: true,
  imports: [
    AssistantTableComponent,
    AssistantFormModalComponent,
    DeleteConfirmModalComponent,
  ],
  templateUrl: './pharmacy-assistants.component.html',
  styleUrl: './pharmacy-assistants.component.scss',
  providers: [AssistantsFacade],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyAssistantsComponent implements OnInit {
  readonly facade = inject(AssistantsFacade);
  private readonly titleService = inject(PageTitleService);

  ngOnInit(): void {
    this.facade.loadAll();
    this.titleService.set('Assisants');
  }

  onEdit(assistant: Assistant): void {
    this.facade.openEdit(assistant);
  }

  onDelete(assistant: Assistant): void {
    this.facade.openDelete(assistant);
  }

  onSave(value: AssistantFormValue): void {
    this.facade.save(value);
  }
}
