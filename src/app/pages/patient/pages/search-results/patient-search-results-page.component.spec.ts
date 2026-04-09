import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientSearchResultsPageComponent } from './patient-search-results-page.component';

describe('PatientSearchResultsPageComponent', () => {
  let component: PatientSearchResultsPageComponent;
  let fixture: ComponentFixture<PatientSearchResultsPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientSearchResultsPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PatientSearchResultsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
