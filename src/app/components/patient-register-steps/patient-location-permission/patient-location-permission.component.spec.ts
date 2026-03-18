import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientLocationPermissionComponent } from './patient-location-permission.component';

describe('PatientLocationPermissionComponent', () => {
  let component: PatientLocationPermissionComponent;
  let fixture: ComponentFixture<PatientLocationPermissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientLocationPermissionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PatientLocationPermissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
