import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockTableRowComponent } from './stock-table-row.component';

describe('StockTableRowComponent', () => {
  let component: StockTableRowComponent;
  let fixture: ComponentFixture<StockTableRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockTableRowComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockTableRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
