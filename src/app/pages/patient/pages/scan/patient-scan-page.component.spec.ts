import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Location } from '@angular/common';
import { provideRouter } from '@angular/router';

import { PatientScanPageComponent } from './patient-scan-page.component';
import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';

describe('PatientScanPageComponent', () => {
  let component: PatientScanPageComponent;
  let fixture: ComponentFixture<PatientScanPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientScanPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: Location,
          useValue: {
            back: jasmine.createSpy('back')
          }
        },
        {
          provide: PatientAppFacade,
          useValue: {
            medications: [],
            extractOrdonnanceFromFile: jasmine.createSpy('extractOrdonnanceFromFile'),
            setSelectedMedications: jasmine.createSpy('setSelectedMedications'),
            setSelectedScanMedicationLabels: jasmine.createSpy('setSelectedScanMedicationLabels'),
            setSearchQuery: jasmine.createSpy('setSearchQuery'),
            setHasScannedOrdonnance: jasmine.createSpy('setHasScannedOrdonnance')
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientScanPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
