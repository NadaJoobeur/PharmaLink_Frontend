import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { AdminSettingsPageComponent } from './admin-settings.component';
import { AdminSettingsFacade } from './admin-settings.facade';

// Verifie que la page des parametres admin se cree correctement.
describe('AdminSettingsPageComponent', () => {
  let component: AdminSettingsPageComponent;
  let fixture: ComponentFixture<AdminSettingsPageComponent>;

  const facadeMock: Partial<AdminSettingsFacade> = {
    profile: signal(null),
    isLoading: signal(false),
    isSavingProfile: signal(false),
    isChangingPassword: signal(false),
    isUploadingPhoto: signal(false),
    loadError: signal<string | null>(null),
    profileError: signal<string | null>(null),
    passwordError: signal<string | null>(null),
    photoError: signal<string | null>(null),
    profileSaveSuccess: signal(false),
    passwordSaveSuccess: signal(false),
    photoUploadSuccess: signal(false),
    pageSubtitle: signal('Consultez et mettez a jour vos informations personnelles.'),
    load: jasmine.createSpy('load'),
    saveProfile: jasmine.createSpy('saveProfile'),
    changePassword: jasmine.createSpy('changePassword'),
    uploadPhoto: jasmine.createSpy('uploadPhoto'),
    dismissProfileSuccess: jasmine.createSpy('dismissProfileSuccess'),
    dismissPasswordSuccess: jasmine.createSpy('dismissPasswordSuccess'),
    dismissPhotoSuccess: jasmine.createSpy('dismissPhotoSuccess'),
  };

  beforeEach(async () => {
    await TestBed
      .configureTestingModule({
        imports: [AdminSettingsPageComponent],
      })
      .overrideComponent(AdminSettingsPageComponent, {
        set: {
          providers: [
            { provide: AdminSettingsFacade, useValue: facadeMock }
          ]
        }
      })
      .compileComponents();

    fixture = TestBed.createComponent(AdminSettingsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
