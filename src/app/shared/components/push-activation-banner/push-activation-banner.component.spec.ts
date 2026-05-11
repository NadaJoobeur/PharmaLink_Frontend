import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PushActivationBannerComponent } from './push-activation-banner.component';

describe('PushActivationBannerComponent', () => {
  let component: PushActivationBannerComponent;
  let fixture: ComponentFixture<PushActivationBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PushActivationBannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PushActivationBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
