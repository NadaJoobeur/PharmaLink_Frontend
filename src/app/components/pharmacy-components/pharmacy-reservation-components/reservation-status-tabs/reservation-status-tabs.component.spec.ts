import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReservationStatusTabsComponent } from './reservation-status-tabs.component';

describe('ReservationStatusTabsComponent', () => {
  let component: ReservationStatusTabsComponent;
  let fixture: ComponentFixture<ReservationStatusTabsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationStatusTabsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReservationStatusTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
