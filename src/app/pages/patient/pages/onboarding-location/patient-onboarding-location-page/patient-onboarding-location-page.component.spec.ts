import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientOnboardingLocationPageComponent } from './patient-onboarding-location-page.component';

describe('PatientOnboardingLocationPageComponent', () => {
  let component: PatientOnboardingLocationPageComponent;
  let fixture: ComponentFixture<PatientOnboardingLocationPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientOnboardingLocationPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PatientOnboardingLocationPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
