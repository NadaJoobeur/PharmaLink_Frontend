import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyLocationComponent } from './pharmacy-location.component';

describe('PharmacyLocationComponent', () => {
  let component: PharmacyLocationComponent;
  let fixture: ComponentFixture<PharmacyLocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PharmacyLocationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PharmacyLocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
