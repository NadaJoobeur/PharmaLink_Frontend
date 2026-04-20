import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSuccessToastComponent } from './admin-success-toast.component';

describe('AdminSuccessToastComponent', () => {
  let component: AdminSuccessToastComponent;
  let fixture: ComponentFixture<AdminSuccessToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSuccessToastComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminSuccessToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
