import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminUserAssistantCreateFormComponent } from './admin-user-assistant-create-form.component';

describe('AdminUserAssistantCreateFormComponent', () => {
  let component: AdminUserAssistantCreateFormComponent;
  let fixture: ComponentFixture<AdminUserAssistantCreateFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUserAssistantCreateFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminUserAssistantCreateFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
