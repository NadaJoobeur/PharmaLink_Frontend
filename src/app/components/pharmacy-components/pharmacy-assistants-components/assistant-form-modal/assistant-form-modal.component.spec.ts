import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssistantFormModalComponent } from './assistant-form-modal.component';

describe('AssistantFormModalComponent', () => {
  let component: AssistantFormModalComponent;
  let fixture: ComponentFixture<AssistantFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssistantFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssistantFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
