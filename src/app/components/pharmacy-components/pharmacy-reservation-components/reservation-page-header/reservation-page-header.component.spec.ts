import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReservationPageHeaderComponent } from './reservation-page-header.component';

describe('ReservationPageHeaderComponent', () => {
  let component: ReservationPageHeaderComponent;
  let fixture: ComponentFixture<ReservationPageHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationPageHeaderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReservationPageHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
