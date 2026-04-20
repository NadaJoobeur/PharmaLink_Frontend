import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminUserCreatePageComponent } from './admin-user-create-page.component';

describe('AdminUserCreatePageComponent', () => {
  let component: AdminUserCreatePageComponent;
  let fixture: ComponentFixture<AdminUserCreatePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUserCreatePageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminUserCreatePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
