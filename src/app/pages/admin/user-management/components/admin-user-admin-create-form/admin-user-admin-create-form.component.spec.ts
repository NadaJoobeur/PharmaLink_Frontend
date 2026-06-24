import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminUserAdminCreateFormComponent } from './admin-user-admin-create-form.component';

describe('AdminUserAdminCreateFormComponent', () => {
  let component: AdminUserAdminCreateFormComponent;
  let fixture: ComponentFixture<AdminUserAdminCreateFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUserAdminCreateFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminUserAdminCreateFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
