import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientReservationDetailPageComponent } from './patient-reservation-detail-page.component';

describe('PatientReservationDetailPageComponent', () => {
  let component: PatientReservationDetailPageComponent;
  let fixture: ComponentFixture<PatientReservationDetailPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientReservationDetailPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientReservationDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
