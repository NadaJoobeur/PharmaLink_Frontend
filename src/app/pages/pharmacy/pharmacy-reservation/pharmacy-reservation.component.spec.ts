import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyReservationComponent } from './pharmacy-reservation.component';

describe('PharmacyReservationComponent', () => {
  let component: PharmacyReservationComponent;
  let fixture: ComponentFixture<PharmacyReservationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PharmacyReservationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PharmacyReservationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
