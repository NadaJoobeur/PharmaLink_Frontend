import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingsSectionCardComponent } from './settings-section-card.component';

describe('SettingsSectionCardComponent', () => {
  let component: SettingsSectionCardComponent;
  let fixture: ComponentFixture<SettingsSectionCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsSectionCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SettingsSectionCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
