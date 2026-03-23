import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationFilterTabsComponent } from './notification-filter-tabs.component';

describe('NotificationFilterTabsComponent', () => {
  let component: NotificationFilterTabsComponent;
  let fixture: ComponentFixture<NotificationFilterTabsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationFilterTabsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotificationFilterTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
