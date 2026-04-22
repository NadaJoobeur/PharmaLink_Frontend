import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardBlockedReservationsComponent } from './dashboard-blocked-reservations.component';

describe('DashboardBlockedReservationsComponent', () => {
  let component: DashboardBlockedReservationsComponent;
  let fixture: ComponentFixture<DashboardBlockedReservationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardBlockedReservationsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardBlockedReservationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
