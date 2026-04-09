import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditPersonalInfoFormComponent } from './edit-personal-info-form.component';

describe('EditPersonalInfoFormComponent', () => {
  let component: EditPersonalInfoFormComponent;
  let fixture: ComponentFixture<EditPersonalInfoFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditPersonalInfoFormComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EditPersonalInfoFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
