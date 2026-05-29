import { ChangeDetectionStrategy, Component, OnInit, effect, inject } from '@angular/core';
import { timer } from 'rxjs';

import { Assistant } from '../../../../core/pharmacy/assistants/models/assistant.model';
import { AssistantFormValue } from '../../../../core/pharmacy/assistants/models/assistant-form.model';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';
import { AssistantFormModalComponent } from '../../../components/pharmacy-components/pharmacy-assistants-components/assistant-form-modal/assistant-form-modal.component';
import { AssistantTableComponent } from '../../../components/pharmacy-components/pharmacy-assistants-components/assistant-table/assistant-table.component';
import { DeleteConfirmModalComponent } from '../../../components/pharmacy-components/pharmacy-assistants-components/delete-confirm-modal/delete-confirm-modal.component';
import { ActionSuccessBannerComponent } from '../../../components/pharmacy-components/pharmacy-reservation-detail-components/action-success-banner/action-success-banner.component';
import { AssistantsFacade } from './assistants.facade';

@Component({
  selector: 'app-pharmacy-assistants',
  standalone: true,
  imports: [
    AssistantTableComponent,
    AssistantFormModalComponent,
    DeleteConfirmModalComponent,
    ActionSuccessBannerComponent,
  ],
  templateUrl: './pharmacy-assistants.component.html',
  styleUrl: './pharmacy-assistants.component.scss',
  providers: [AssistantsFacade],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyAssistantsComponent implements OnInit {
  readonly facade = inject(AssistantsFacade);
  private readonly titleService = inject(PageTitleService);

  constructor() {
    effect((onCleanup) => {
      const success = this.facade.success();

      if (!success) {
        return;
      }

      const subscription = timer(3500).subscribe(() => {
        if (this.facade.success() === success) {
          this.facade.clearSuccess();
        }
      });

      onCleanup(() => subscription.unsubscribe());
    });
  }

  ngOnInit(): void {
    this.facade.loadAll();
    this.titleService.set('Assistants');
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

  dismissSuccess(): void {
    this.facade.clearSuccess();
  }
}
