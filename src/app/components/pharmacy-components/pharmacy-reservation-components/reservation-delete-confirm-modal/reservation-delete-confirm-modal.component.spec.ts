import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReservationDeleteConfirmModalComponent } from './reservation-delete-confirm-modal.component';

describe('ReservationDeleteConfirmModalComponent', () => {
  let component: ReservationDeleteConfirmModalComponent;
  let fixture: ComponentFixture<ReservationDeleteConfirmModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationDeleteConfirmModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReservationDeleteConfirmModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
