import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientAccountSecurityPageComponent } from './patient-account-security-page.component';

describe('PatientAccountSecurityPageComponent', () => {
  let component: PatientAccountSecurityPageComponent;
  let fixture: ComponentFixture<PatientAccountSecurityPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientAccountSecurityPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientAccountSecurityPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
