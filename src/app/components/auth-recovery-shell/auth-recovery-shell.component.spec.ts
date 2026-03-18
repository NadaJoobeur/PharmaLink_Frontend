import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthRecoveryShellComponent } from './auth-recovery-shell.component';

describe('AuthRecoveryShellComponent', () => {
  let component: AuthRecoveryShellComponent;
  let fixture: ComponentFixture<AuthRecoveryShellComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthRecoveryShellComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthRecoveryShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
