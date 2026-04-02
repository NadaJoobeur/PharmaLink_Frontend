import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditPersonalInfoSectionHeaderComponent } from './edit-personal-info-section-header.component';

describe('EditPersonalInfoSectionHeaderComponent', () => {
  let component: EditPersonalInfoSectionHeaderComponent;
  let fixture: ComponentFixture<EditPersonalInfoSectionHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditPersonalInfoSectionHeaderComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EditPersonalInfoSectionHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
