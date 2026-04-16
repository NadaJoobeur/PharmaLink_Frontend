import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffProfileSummaryCardComponent } from './staff-profile-summary-card.component';

describe('StaffProfileSummaryCardComponent', () => {
  let component: StaffProfileSummaryCardComponent;
  let fixture: ComponentFixture<StaffProfileSummaryCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaffProfileSummaryCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StaffProfileSummaryCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
