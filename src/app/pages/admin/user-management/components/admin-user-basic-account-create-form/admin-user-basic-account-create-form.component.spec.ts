import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminUserBasicAccountCreateFormComponent } from './admin-user-basic-account-create-form.component';

describe('AdminUserBasicAccountCreateFormComponent', () => {
  let component: AdminUserBasicAccountCreateFormComponent;
  let fixture: ComponentFixture<AdminUserBasicAccountCreateFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUserBasicAccountCreateFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminUserBasicAccountCreateFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
