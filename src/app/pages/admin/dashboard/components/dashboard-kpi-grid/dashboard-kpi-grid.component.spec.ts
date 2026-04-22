import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardKpiGridComponent } from './dashboard-kpi-grid.component';

describe('DashboardKpiGridComponent', () => {
  let component: DashboardKpiGridComponent;
  let fixture: ComponentFixture<DashboardKpiGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardKpiGridComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardKpiGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
