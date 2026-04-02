import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientReservePageComponent } from './patient-reserve-page.component';

describe('PatientReservePageComponent', () => {
  let component: PatientReservePageComponent;
  let fixture: ComponentFixture<PatientReservePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientReservePageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientReservePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
