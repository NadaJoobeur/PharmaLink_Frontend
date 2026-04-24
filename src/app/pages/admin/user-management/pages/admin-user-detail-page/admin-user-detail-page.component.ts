import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { resolveAdminUserDisplayStatus } from '../../../../../../core/admin/constants/admin-user.constants';
import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';
import { AdminConfirmModalComponent } from '../../../../../shared/components/admin/admin-confirm-modal/admin-confirm-modal.component';
import { AdminSuccessToastComponent } from '../../../../../shared/components/admin/admin-success-toast/admin-success-toast.component';
import { AdminUserDetailFacade } from './admin-user-detail.facade';
import { AdminUserDetailHeaderComponent } from '../../components/admin-user-detail-header/admin-user-detail-header.component';
import { AdminUserDetailSectionsComponent } from '../../components/admin-user-detail-sections/admin-user-detail-sections.component';

@Component({
  selector: 'app-admin-user-detail-page',
  standalone: true,
  imports: [
    AdminConfirmModalComponent,
    AdminSuccessToastComponent,
    AdminUserDetailHeaderComponent,
    AdminUserDetailSectionsComponent
  ],
  templateUrl: './admin-user-detail-page.component.html',
  styleUrl: './admin-user-detail-page.component.scss',
  providers: [AdminUserDetailFacade],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly facade = inject(AdminUserDetailFacade);

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    const userId = rawId ? Number(rawId) : NaN;
    const updated = this.route.snapshot.queryParamMap.get('updated');

    if (!Number.isNaN(userId)) {
      this.facade.loadUser(userId);
    }

    if (updated === '1') {
      this.facade.showUpdatedSuccess();
    }
  }

  canEdit(user: AdminUserDetail): boolean {
    return resolveAdminUserDisplayStatus(user.displayStatus, user.statut) !== 'EN_ATTENTE_ACTIVATION';
  }
}
