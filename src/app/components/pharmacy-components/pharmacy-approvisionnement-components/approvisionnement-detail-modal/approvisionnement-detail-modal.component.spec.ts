import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApprovisionnementDetailModalComponent } from './approvisionnement-detail-modal.component';

describe('ApprovisionnementDetailModalComponent', () => {
  let component: ApprovisionnementDetailModalComponent;
  let fixture: ComponentFixture<ApprovisionnementDetailModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApprovisionnementDetailModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApprovisionnementDetailModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
