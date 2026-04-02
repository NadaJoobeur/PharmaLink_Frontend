import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientPharmaciesPageComponent } from './patient-pharmacies-page.component';

describe('PatientPharmaciesPageComponent', () => {
  let component: PatientPharmaciesPageComponent;
  let fixture: ComponentFixture<PatientPharmaciesPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientPharmaciesPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientPharmaciesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
