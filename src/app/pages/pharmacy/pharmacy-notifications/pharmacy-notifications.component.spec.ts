import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyNotificationsComponent } from './pharmacy-notifications.component';

describe('PharmacyNotificationsComponent', () => {
  let component: PharmacyNotificationsComponent;
  let fixture: ComponentFixture<PharmacyNotificationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PharmacyNotificationsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PharmacyNotificationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
