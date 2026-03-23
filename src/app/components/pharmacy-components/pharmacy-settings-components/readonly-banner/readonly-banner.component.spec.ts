import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReadonlyBannerComponent } from './readonly-banner.component';

describe('ReadonlyBannerComponent', () => {
  let component: ReadonlyBannerComponent;
  let fixture: ComponentFixture<ReadonlyBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReadonlyBannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReadonlyBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
