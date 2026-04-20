import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { AdminUserEditFacade } from './admin-user-edit.facade';
import { AdminUserEditFormComponent } from '../../components/admin-user-edit-form/admin-user-edit-form.component';

@Component({
  selector: 'app-admin-user-edit-page',
  standalone: true,
  imports: [AdminUserEditFormComponent],
  templateUrl: './admin-user-edit-page.component.html',
  styleUrl: './admin-user-edit-page.component.scss',
  providers: [AdminUserEditFacade],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserEditPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly facade = inject(AdminUserEditFacade);

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    const userId = rawId ? Number(rawId) : NaN;

    if (!Number.isNaN(userId)) {
      this.facade.loadUser(userId);
    }
  }
}
