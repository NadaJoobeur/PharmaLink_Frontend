import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffPersonalInfoFormComponent } from './staff-personal-info-form.component';

describe('StaffPersonalInfoFormComponent', () => {
  let component: StaffPersonalInfoFormComponent;
  let fixture: ComponentFixture<StaffPersonalInfoFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaffPersonalInfoFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StaffPersonalInfoFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
