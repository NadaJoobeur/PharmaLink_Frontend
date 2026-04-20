import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyLegalDocumentFieldsComponent } from './pharmacy-legal-document-fields.component';

describe('PharmacyLegalDocumentFieldsComponent', () => {
  let component: PharmacyLegalDocumentFieldsComponent;
  let fixture: ComponentFixture<PharmacyLegalDocumentFieldsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PharmacyLegalDocumentFieldsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PharmacyLegalDocumentFieldsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
