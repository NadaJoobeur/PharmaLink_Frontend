import { computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientAccountSecurityPageComponent } from './patient-account-security-page.component';
import { PushSubscriptionService } from '../../../../../core/utils/services/push-subscription.service';

describe('PatientAccountSecurityPageComponent', () => {
  let component: PatientAccountSecurityPageComponent;
  let fixture: ComponentFixture<PatientAccountSecurityPageComponent>;

  const isEnabledState = signal(false);
  const isSyncingState = signal(false);
  const isSupportedState = signal(true);
  const isPermissionDeniedState = signal(false);
  const isPreferenceEnabledState = signal(false);
  const isPromptDismissedState = signal(false);
  const isPromptSnoozedState = signal(false);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientAccountSecurityPageComponent],
      providers: [
        {
          provide: PushSubscriptionService,
          useValue: {
            isCurrentBrowserRegistered: isEnabledState.asReadonly(),
            isSyncing: isSyncingState.asReadonly(),
            isSupported: isSupportedState.asReadonly(),
            isPermissionDenied: isPermissionDeniedState.asReadonly(),
            isPreferenceEnabled: isPreferenceEnabledState.asReadonly(),
            isPromptDismissed: isPromptDismissedState.asReadonly(),
            isPromptSnoozed: isPromptSnoozedState.asReadonly(),
            error: signal<string | null>(null).asReadonly(),
            canManageCurrentUser: computed(() => true),
            setCurrentBrowserNotificationsEnabled: async () => true,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PatientAccountSecurityPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
