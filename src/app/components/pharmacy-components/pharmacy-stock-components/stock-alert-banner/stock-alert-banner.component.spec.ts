import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockAlertBannerComponent } from './stock-alert-banner.component';

describe('StockAlertBannerComponent', () => {
  let component: StockAlertBannerComponent;
  let fixture: ComponentFixture<StockAlertBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockAlertBannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockAlertBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
