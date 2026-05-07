import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientNotificationDetailModalComponent } from './patient-notification-detail-modal.component';

describe('PatientNotificationDetailModalComponent', () => {
  let component: PatientNotificationDetailModalComponent;
  let fixture: ComponentFixture<PatientNotificationDetailModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientNotificationDetailModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PatientNotificationDetailModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
