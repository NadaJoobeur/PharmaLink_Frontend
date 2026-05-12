import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { AdminReclamation } from '../../../../core/admin/models/reclamation-management.model';
import { AuthStorageService } from '../../../../core/auth/services/auth-storage.service';
import { PatientReclamationSubmissionFacade } from '../../../../core/patient/facades/patient-reclamation-submission.facade';
import { PatientReclamationService } from '../../../../core/patient/services/patient-reclamation.service';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';
import { PharmacySubmitClaimComponent } from './pharmacy-submit-claim.component';

describe('PharmacySubmitClaimComponent', () => {
  let fixture: ComponentFixture<PharmacySubmitClaimComponent>;
  let component: PharmacySubmitClaimComponent;
  let patientReclamationService: jasmine.SpyObj<PatientReclamationService>;
  let authStorage: AuthStorageService;
  let submissionFacade: {
    readonly status: ReturnType<typeof signal>;
    readonly errors: ReturnType<typeof signal>;
    clearError: jasmine.Spy;
    resetSubmissionState: jasmine.Spy;
    submit: jasmine.Spy;
  };

  beforeEach(async () => {
    const historyItem: AdminReclamation = {
      id: 'rec-123',
      sourceRole: 'pharmacien',
      senderName: 'Yasmin Test',
      senderEmail: 'pharmacien@test.local',
      claimType: 'IncohÃ©rence de stock synchronisÃ©',
      message: 'Le stock affichÃ© ne correspond pas Ã  la base de donnÃ©es.',
      pharmacyName: 'Pharmacie Al Amal',
      createdAt: '2026-04-23T10:00:00.000Z',
      status: 'nouvelle',
      response: null,
      respondedAt: null
    };

    patientReclamationService = jasmine.createSpyObj<PatientReclamationService>('PatientReclamationService', ['getReclamations']);
    patientReclamationService.getReclamations.and.returnValue(of([historyItem]));

    submissionFacade = {
      status: signal<'idle' | 'submitting' | 'success'>('idle'),
      errors: signal({}),
      clearError: jasmine.createSpy('clearError'),
      resetSubmissionState: jasmine.createSpy('resetSubmissionState'),
      submit: jasmine.createSpy('submit')
    };

    await TestBed.configureTestingModule({
      imports: [PharmacySubmitClaimComponent],
      providers: [
        { provide: PatientReclamationService, useValue: patientReclamationService },
        { provide: PatientReclamationSubmissionFacade, useValue: submissionFacade },
        AuthStorageService,
        { provide: PageTitleService, useValue: { set: jasmine.createSpy('set') } }
      ]
    }).compileComponents();

      authStorage = TestBed.inject(AuthStorageService);
      authStorage.setCurrentUser({
        email: 'pharmacien@test.local',
        nom: 'Test',
        prenom: 'Yasmin',
        role: 'PHARMACIEN',
        photoPath: null,
        permissions: [],
        pharmacyId: 7,
        pharmacyName: 'Pharmacie Al Amal',
        onboardingRoute: null
      });

    fixture = TestBed.createComponent(PharmacySubmitClaimComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
      authStorage.removeCurrentUser();
  });

  it('creates the page with the HTTP-backed reclamation flow', () => {
    expect(component).toBeTruthy();

    component.submit();

    expect(submissionFacade.submit).toHaveBeenCalled();
    expect(submissionFacade.submit).toHaveBeenCalledWith(
      jasmine.objectContaining({ claimType: '', customClaimType: '', claimText: '' }),
      jasmine.objectContaining({ pharmacyName: 'Pharmacie Al Amal' }),
      component.claimTypes
    );
    expect(patientReclamationService.getReclamations).not.toHaveBeenCalled();
  });

  it('loads history from the backend-backed service', () => {
    component.toggleHistoryPanel();

    expect(patientReclamationService.getReclamations).toHaveBeenCalled();
    expect(component.historyItems().length).toBe(1);
    expect(component.historyItems()[0].id).toBe('rec-123');
  });
});
