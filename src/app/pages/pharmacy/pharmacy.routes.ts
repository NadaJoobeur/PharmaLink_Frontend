import { Routes } from '@angular/router';

import { authGuard } from '../../../core/auth/guards/auth.guard';
import { onboardingEnforcementGuard } from '../../../core/auth/guards/onboarding-enforcement.guard';
import { pharmacyFeatureGuard } from '../../../core/auth/guards/pharmacy-feature.guard';
import { PharmacyLayoutComponent } from './pharmacy-layout/pharmacy-layout.component';
import { PharmacyDashboardComponent } from './pharmacy-dashboard/pharmacy-dashboard.component';
import { PharmacyReservationsComponent } from './pharmacy-reservation/pharmacy-reservation.component';
import { PharmacyReservationDetailComponent } from './pharmacy-reservation-detail/pharmacy-reservation-detail.component';
import { PharmacyStockComponent } from './pharmacy-stock/pharmacy-stock.component';
import { PharmacyNotificationsComponent } from './pharmacy-notifications/pharmacy-notifications.component';
import { PharmacyAssistantsComponent } from './pharmacy-assistants/pharmacy-assistants.component';
import { PharmacySettingsComponent } from './pharmacy-settings/pharmacy-settings.component';
import { PharmacySubmitClaimComponent } from './pharmacy-submit-claim/pharmacy-submit-claim.component';
import { StaffProfileComponent } from './staff-profile/staff-profile.component';
import { PharmacyApprovisionnementsComponent } from './pharmacy-approvisionnements/pharmacy-approvisionnements.component';

export const PharmacyRoutes: Routes = [
  {
    path: 'onboarding',
    loadComponent: () =>
      import('./pharmacy-onboarding/pharmacy-onboarding-page/pharmacy-onboarding-page.component').then(
        (m) => m.PharmacyOnboardingPageComponent
      ),
  },
  {
    path: '',
    component: PharmacyLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [onboardingEnforcementGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        component: PharmacyDashboardComponent,
      },
      {
        path: 'reservations',
        component: PharmacyReservationsComponent,
        canActivate: [pharmacyFeatureGuard('RESERVATIONS')],
      },
      {
        path: 'reservations/:id',
        component: PharmacyReservationDetailComponent,
        canActivate: [pharmacyFeatureGuard('RESERVATIONS')],
      },
      {
        path: 'stock',
        component: PharmacyStockComponent,
        canActivate: [pharmacyFeatureGuard('STOCK')],
      },
      {
        path: 'notifications',
        component: PharmacyNotificationsComponent,
      },
      {
        path: 'reclamations',
        component: PharmacySubmitClaimComponent,
        canActivate: [pharmacyFeatureGuard('RECLAMATIONS')],
      },
      {
        path: 'assistants',
        component: PharmacyAssistantsComponent,
      },
      {
        path: 'settings',
        component: PharmacySettingsComponent,
      },
      {
        path: 'staff-profile',
        component: StaffProfileComponent,
      },
      {
        path: 'approvisionnements',
        component: PharmacyApprovisionnementsComponent,
        canActivate: [pharmacyFeatureGuard('APPROVISIONNEMENTS')],
      },
    ],
  },
];
