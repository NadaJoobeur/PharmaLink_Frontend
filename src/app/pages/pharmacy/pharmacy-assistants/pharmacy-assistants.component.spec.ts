import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyAssistantsComponent } from './pharmacy-assistants.component';

describe('PharmacyAssistantsComponent', () => {
  let component: PharmacyAssistantsComponent;
  let fixture: ComponentFixture<PharmacyAssistantsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PharmacyAssistantsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PharmacyAssistantsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
