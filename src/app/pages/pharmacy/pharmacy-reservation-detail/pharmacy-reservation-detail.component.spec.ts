import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyReservationDetailComponent } from './pharmacy-reservation-detail.component';

describe('PharmacyReservationDetailComponent', () => {
  let component: PharmacyReservationDetailComponent;
  let fixture: ComponentFixture<PharmacyReservationDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PharmacyReservationDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PharmacyReservationDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
