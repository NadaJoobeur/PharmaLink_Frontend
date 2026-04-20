import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminUserAccessModeFieldsComponent } from './admin-user-access-mode-fields.component';

describe('AdminUserAccessModeFieldsComponent', () => {
  let component: AdminUserAccessModeFieldsComponent;
  let fixture: ComponentFixture<AdminUserAccessModeFieldsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUserAccessModeFieldsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminUserAccessModeFieldsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
