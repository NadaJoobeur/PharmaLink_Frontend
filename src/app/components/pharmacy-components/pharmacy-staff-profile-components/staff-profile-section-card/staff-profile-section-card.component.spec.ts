import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffProfileSectionCardComponent } from './staff-profile-section-card.component';

describe('StaffProfileSectionCardComponent', () => {
  let component: StaffProfileSectionCardComponent;
  let fixture: ComponentFixture<StaffProfileSectionCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaffProfileSectionCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StaffProfileSectionCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
