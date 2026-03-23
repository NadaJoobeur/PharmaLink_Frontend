import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReservationEmptyStateComponent } from './reservation-empty-state.component';

describe('ReservationEmptyStateComponent', () => {
  let component: ReservationEmptyStateComponent;
  let fixture: ComponentFixture<ReservationEmptyStateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationEmptyStateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReservationEmptyStateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
