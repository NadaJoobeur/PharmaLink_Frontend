import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccessCardsComponent } from './access-cards.component';

describe('AccessCardsComponent', () => {
  let component: AccessCardsComponent;
  let fixture: ComponentFixture<AccessCardsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccessCardsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccessCardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
