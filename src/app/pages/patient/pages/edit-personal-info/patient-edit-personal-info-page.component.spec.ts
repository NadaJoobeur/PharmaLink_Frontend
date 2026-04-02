import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientEditPersonalInfoPageComponent } from './patient-edit-personal-info-page.component';

describe('PatientEditPersonalInfoPageComponent', () => {
  let component: PatientEditPersonalInfoPageComponent;
  let fixture: ComponentFixture<PatientEditPersonalInfoPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientEditPersonalInfoPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientEditPersonalInfoPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
