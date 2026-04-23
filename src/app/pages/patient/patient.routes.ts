import { Routes } from '@angular/router';
import { authGuard } from '../../../core/auth/guards/auth.guard';
import { onboardingEnforcementGuard } from '../../../core/auth/guards/onboarding-enforcement.guard';
import { PatientShellComponent } from './patient-shell/patient-shell.component';

export const patientRoutes: Routes = [
  {
    path: 'onboarding/location',
    loadComponent: () =>
      import('./pages/onboarding-location/patient-onboarding-location-page/patient-onboarding-location-page.component').then(
        (m) => m.PatientOnboardingLocationPageComponent
      )
  },
  {
    path: '',
    component: PatientShellComponent,
    canActivate: [authGuard],
    canActivateChild: [onboardingEnforcementGuard],
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./pages/home/patient-home-page.component').then((m) => m.PatientHomePageComponent)
      },
      { path: 'dashboard', redirectTo: 'home', pathMatch: 'full' },
      {
        path: 'search',
        loadComponent: () =>
          import('./pages/search/patient-search-page.component').then((m) => m.PatientSearchPageComponent)
      },
      {
        path: 'search-results',
        loadComponent: () =>
          import('./pages/search-results/patient-search-results-page.component').then(
            (m) => m.PatientSearchResultsPageComponent
          )
      },
      {
        path: 'pharmacies',
        loadComponent: () =>
          import('./pages/pharmacies/patient-pharmacies-page.component').then(
            (m) => m.PatientPharmaciesPageComponent
          )
      },
      {
        path: 'scan',
        loadComponent: () =>
          import('./pages/scan/patient-scan-page.component').then((m) => m.PatientScanPageComponent)
      },
      {
        path: 'reserve/:pharmacyId',
        loadComponent: () =>
          import('./pages/reserve/patient-reserve-page.component').then((m) => m.PatientReservePageComponent)
      },
      {
        path: 'reservation/:reservationId',
        loadComponent: () =>
          import('./pages/reservation-detail/patient-reservation-detail-page.component').then(
            (m) => m.PatientReservationDetailPageComponent
          )
      },
      {
        path: 'history',
        loadComponent: () =>
          import('./pages/history/patient-history-page.component').then((m) => m.PatientHistoryPageComponent)
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./pages/notifications/patient-notifications-page.component').then(
            (m) => m.PatientNotificationsPageComponent
          )
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/profile/patient-profile-page.component').then((m) => m.PatientProfilePageComponent)
      },
      {
        path: 'edit-personal-info',
        loadComponent: () =>
          import('./pages/edit-personal-info/patient-edit-personal-info-page.component').then(
            (m) => m.PatientEditPersonalInfoPageComponent
          )
      },
      {
        path: 'account-security',
        loadComponent: () =>
          import('./pages/account-security/patient-account-security-page.component').then(
            (m) => m.PatientAccountSecurityPageComponent
          )
      },
      {
        path: 'location-permission',
        loadComponent: () =>
          import('./pages/default-address/patient-default-address-page.component').then(
            (m) => m.PatientDefaultAddressPageComponent
          )
      },
      {
        path: 'notification-permission',
        loadComponent: () =>
          import('./pages/notification-preferences/patient-notification-preferences-page.component').then(
            (m) => m.PatientNotificationPreferencesPageComponent
          )
      },
      {
        path: 'submit-claim',
        loadComponent: () =>
          import('./pages/submit-claim/patient-submit-claim-page.component').then(
            (m) => m.PatientSubmitClaimPageComponent
          )
      },
      { path: 'help', redirectTo: 'profile', pathMatch: 'full' },
      { path: 'help/submit-claim', redirectTo: 'submit-claim', pathMatch: 'full' },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: '**', redirectTo: 'home' }
    ]
  }
];
