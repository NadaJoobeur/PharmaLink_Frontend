import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReservationSearchBarComponent } from './reservation-search-bar.component';

describe('ReservationSearchBarComponent', () => {
  let component: ReservationSearchBarComponent;
  let fixture: ComponentFixture<ReservationSearchBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationSearchBarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReservationSearchBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
