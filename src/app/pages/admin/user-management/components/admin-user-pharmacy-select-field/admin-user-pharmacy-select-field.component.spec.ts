import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminUserPharmacySelectFieldComponent } from './admin-user-pharmacy-select-field.component';

describe('AdminUserPharmacySelectFieldComponent', () => {
  let component: AdminUserPharmacySelectFieldComponent;
  let fixture: ComponentFixture<AdminUserPharmacySelectFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUserPharmacySelectFieldComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminUserPharmacySelectFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
