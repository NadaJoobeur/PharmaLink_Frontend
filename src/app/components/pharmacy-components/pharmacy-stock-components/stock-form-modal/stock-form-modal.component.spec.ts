import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockFormModalComponent } from './stock-form-modal.component';

describe('StockFormModalComponent', () => {
  let component: StockFormModalComponent;
  let fixture: ComponentFixture<StockFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
