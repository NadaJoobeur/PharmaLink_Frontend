import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyReservationsComponent } from './pharmacy-reservation.component';

describe('PharmacyReservationsComponent', () => {
  let component: PharmacyReservationsComponent;
  let fixture: ComponentFixture<PharmacyReservationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PharmacyReservationsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PharmacyReservationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
