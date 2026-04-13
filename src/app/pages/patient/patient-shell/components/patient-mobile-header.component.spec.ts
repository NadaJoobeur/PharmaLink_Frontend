import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientMobileHeaderComponent } from './patient-mobile-header.component';

describe('PatientMobileHeaderComponent', () => {
  let component: PatientMobileHeaderComponent;
  let fixture: ComponentFixture<PatientMobileHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientMobileHeaderComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientMobileHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
