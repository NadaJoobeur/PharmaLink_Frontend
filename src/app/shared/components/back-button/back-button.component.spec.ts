import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminBackButtonComponent } from './back-button.component';

describe('AdminBackButtonComponent', () => {
  let component: AdminBackButtonComponent;
  let fixture: ComponentFixture<AdminBackButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminBackButtonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminBackButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
