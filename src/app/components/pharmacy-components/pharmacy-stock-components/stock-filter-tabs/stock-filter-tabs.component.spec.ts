import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockFilterTabsComponent } from './stock-filter-tabs.component';

describe('StockFilterTabsComponent', () => {
  let component: StockFilterTabsComponent;
  let fixture: ComponentFixture<StockFilterTabsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockFilterTabsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockFilterTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
