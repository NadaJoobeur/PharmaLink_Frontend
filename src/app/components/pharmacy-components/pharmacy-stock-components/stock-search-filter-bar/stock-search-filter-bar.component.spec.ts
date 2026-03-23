import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockSearchFilterBarComponent } from './stock-search-filter-bar.component';

describe('StockSearchFilterBarComponent', () => {
  let component: StockSearchFilterBarComponent;
  let fixture: ComponentFixture<StockSearchFilterBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockSearchFilterBarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockSearchFilterBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
