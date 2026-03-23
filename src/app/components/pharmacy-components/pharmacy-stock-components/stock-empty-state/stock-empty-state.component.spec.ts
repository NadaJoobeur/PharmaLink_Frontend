import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockEmptyStateComponent } from './stock-empty-state.component';

describe('StockEmptyStateComponent', () => {
  let component: StockEmptyStateComponent;
  let fixture: ComponentFixture<StockEmptyStateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockEmptyStateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockEmptyStateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
