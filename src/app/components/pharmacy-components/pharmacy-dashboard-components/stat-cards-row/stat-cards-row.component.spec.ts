import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatCardsRowComponent } from './stat-cards-row.component';

describe('StatCardsRowComponent', () => {
  let component: StatCardsRowComponent;
  let fixture: ComponentFixture<StatCardsRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatCardsRowComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StatCardsRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
