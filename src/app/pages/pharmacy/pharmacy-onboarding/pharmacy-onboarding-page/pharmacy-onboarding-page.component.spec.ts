import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyOnboardingPageComponent } from './pharmacy-onboarding-page.component';

describe('PharmacyOnboardingPageComponent', () => {
  let component: PharmacyOnboardingPageComponent;
  let fixture: ComponentFixture<PharmacyOnboardingPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PharmacyOnboardingPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PharmacyOnboardingPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
