import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientSubmitClaimPageComponent } from './patient-submit-claim-page.component';

describe('PatientSubmitClaimPageComponent', () => {
  let component: PatientSubmitClaimPageComponent;
  let fixture: ComponentFixture<PatientSubmitClaimPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientSubmitClaimPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientSubmitClaimPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
