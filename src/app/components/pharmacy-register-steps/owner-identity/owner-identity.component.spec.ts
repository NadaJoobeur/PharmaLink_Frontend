import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerIdentityComponent } from './owner-identity.component';

describe('OwnerIdentityComponent', () => {
  let component: OwnerIdentityComponent;
  let fixture: ComponentFixture<OwnerIdentityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerIdentityComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OwnerIdentityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
