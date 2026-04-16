import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffPasswordFormComponent } from './staff-password-form.component';

describe('StaffPasswordFormComponent', () => {
  let component: StaffPasswordFormComponent;
  let fixture: ComponentFixture<StaffPasswordFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaffPasswordFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StaffPasswordFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
