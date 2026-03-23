import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockStatusBadgeComponent } from './stock-status-badge.component';

describe('StockStatusBadgeComponent', () => {
  let component: StockStatusBadgeComponent;
  let fixture: ComponentFixture<StockStatusBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockStatusBadgeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockStatusBadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
