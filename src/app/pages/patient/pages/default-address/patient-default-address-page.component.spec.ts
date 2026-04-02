import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientDefaultAddressPageComponent } from './patient-default-address-page.component';

describe('PatientDefaultAddressPageComponent', () => {
  let component: PatientDefaultAddressPageComponent;
  let fixture: ComponentFixture<PatientDefaultAddressPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientDefaultAddressPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientDefaultAddressPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
