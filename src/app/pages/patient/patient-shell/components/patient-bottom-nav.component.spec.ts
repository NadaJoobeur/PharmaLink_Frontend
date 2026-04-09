import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientBottomNavComponent } from './patient-bottom-nav.component';

describe('PatientBottomNavComponent', () => {
  let component: PatientBottomNavComponent;
  let fixture: ComponentFixture<PatientBottomNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientBottomNavComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientBottomNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
