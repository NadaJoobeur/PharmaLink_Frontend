import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountTypeSelectionComponent } from './account-type-selection.component';

describe('AccountTypeSelectionComponent', () => {
  let component: AccountTypeSelectionComponent;
  let fixture: ComponentFixture<AccountTypeSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountTypeSelectionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccountTypeSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
