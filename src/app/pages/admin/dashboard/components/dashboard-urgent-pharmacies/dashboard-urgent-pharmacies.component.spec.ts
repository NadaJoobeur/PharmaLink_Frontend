import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardUrgentPharmaciesComponent } from './dashboard-urgent-pharmacies.component';

describe('DashboardUrgentPharmaciesComponent', () => {
  let component: DashboardUrgentPharmaciesComponent;
  let fixture: ComponentFixture<DashboardUrgentPharmaciesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardUrgentPharmaciesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardUrgentPharmaciesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
