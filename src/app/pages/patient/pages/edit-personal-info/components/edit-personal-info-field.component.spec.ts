import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditPersonalInfoFieldComponent } from './edit-personal-info-field.component';

describe('EditPersonalInfoFieldComponent', () => {
  let component: EditPersonalInfoFieldComponent;
  let fixture: ComponentFixture<EditPersonalInfoFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditPersonalInfoFieldComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EditPersonalInfoFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
