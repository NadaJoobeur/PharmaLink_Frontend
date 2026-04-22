import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardAlertBannerComponent } from './dashboard-alert-banner.component';

describe('DashboardAlertBannerComponent', () => {
  let component: DashboardAlertBannerComponent;
  let fixture: ComponentFixture<DashboardAlertBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardAlertBannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardAlertBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
