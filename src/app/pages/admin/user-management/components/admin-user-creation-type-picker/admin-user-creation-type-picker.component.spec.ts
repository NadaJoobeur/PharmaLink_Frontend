import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminUserCreationTypePickerComponent } from './admin-user-creation-type-picker.component';

describe('AdminUserCreationTypePickerComponent', () => {
  let component: AdminUserCreationTypePickerComponent;
  let fixture: ComponentFixture<AdminUserCreationTypePickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUserCreationTypePickerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminUserCreationTypePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
