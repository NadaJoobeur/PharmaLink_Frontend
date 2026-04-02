import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientScanPageComponent } from './patient-scan-page.component';

describe('PatientScanPageComponent', () => {
  let component: PatientScanPageComponent;
  let fixture: ComponentFixture<PatientScanPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientScanPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientScanPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
