import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientNotificationPreferencesPageComponent } from './patient-notification-preferences-page.component';

describe('PatientNotificationPreferencesPageComponent', () => {
  let component: PatientNotificationPreferencesPageComponent;
  let fixture: ComponentFixture<PatientNotificationPreferencesPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientNotificationPreferencesPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientNotificationPreferencesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
