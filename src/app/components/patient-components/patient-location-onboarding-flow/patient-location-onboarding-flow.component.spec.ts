import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientLocationOnboardingFlowComponent } from './patient-location-onboarding-flow.component';

describe('PatientLocationOnboardingFlowComponent', () => {
  let component: PatientLocationOnboardingFlowComponent;
  let fixture: ComponentFixture<PatientLocationOnboardingFlowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientLocationOnboardingFlowComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PatientLocationOnboardingFlowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
