import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminUserAdminCreateFormComponentTsComponent } from './admin-user-admin-create-form.component';

describe('AdminUserAdminCreateFormComponentTsComponent', () => {
  let component: AdminUserAdminCreateFormComponentTsComponent;
  let fixture: ComponentFixture<AdminUserAdminCreateFormComponentTsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUserAdminCreateFormComponentTsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminUserAdminCreateFormComponentTsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
