import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReservationLifecycleCardComponent } from './reservation-lifecycle-card.component';

describe('ReservationLifecycleCardComponent', () => {
  let component: ReservationLifecycleCardComponent;
  let fixture: ComponentFixture<ReservationLifecycleCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationLifecycleCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReservationLifecycleCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
