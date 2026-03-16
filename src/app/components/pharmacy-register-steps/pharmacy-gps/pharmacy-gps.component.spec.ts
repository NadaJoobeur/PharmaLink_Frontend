import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyGpsComponent } from './pharmacy-gps.component';

describe('PharmacyGpsComponent', () => {
  let component: PharmacyGpsComponent;
  let fixture: ComponentFixture<PharmacyGpsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PharmacyGpsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PharmacyGpsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
