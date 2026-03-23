import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardReservationListComponent } from './dashboard-reservation-list.component';

describe('ReservationListComponent', () => {
  let component: DashboardReservationListComponent;
  let fixture: ComponentFixture<DashboardReservationListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardReservationListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardReservationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
