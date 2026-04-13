import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditPersonalInfoInputWrapperComponent } from './edit-personal-info-input-wrapper.component';

describe('EditPersonalInfoInputWrapperComponent', () => {
  let component: EditPersonalInfoInputWrapperComponent;
  let fixture: ComponentFixture<EditPersonalInfoInputWrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditPersonalInfoInputWrapperComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EditPersonalInfoInputWrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
