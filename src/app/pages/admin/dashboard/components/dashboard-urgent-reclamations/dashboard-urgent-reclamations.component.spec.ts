import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardUrgentReclamationsComponent } from './dashboard-urgent-reclamations.component';

describe('DashboardUrgentReclamationsComponent', () => {
  let component: DashboardUrgentReclamationsComponent;
  let fixture: ComponentFixture<DashboardUrgentReclamationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardUrgentReclamationsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardUrgentReclamationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
