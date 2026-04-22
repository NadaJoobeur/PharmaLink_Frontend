import { Routes } from '@angular/router';

import { AdminShellComponent } from './admin-shell/admin-shell.component';

// Regroupe les routes disponibles dans l espace administrateur.
export const adminRoutes: Routes = [
  {
    path: '',
    component: AdminShellComponent,
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/dashboard-page.component').then((m) => m.DashboardPageComponent)
      },
      {
        path: 'pharmacies',
        loadComponent: () => import('./pharmacy-validation/pharmacy-validation-page.component').then((m) => m.PharmacyValidationPageComponent)
      },
      {
        path: 'reservations',
        loadComponent: () => import('./reservations/reservation-management-page.component').then((m) => m.ReservationManagementPageComponent)
      },
      {
        path: 'reservations/:id',
        loadComponent: () => import('./reservations/admin-reservation-detail-page.component').then((m) => m.AdminReservationDetailPageComponent)
      },
      {
        path: 'medications',
        loadComponent: () => import('./medications/medication-management-page.component').then((m) => m.MedicationManagementPageComponent)
      },
      {
        path: 'statistics',
        loadComponent: () => import('./statistics/statistics-page.component').then((m) => m.StatisticsPageComponent)
      },
      {
        path: 'rules',
        loadComponent: () => import('./system-rules/system-rules-page.component').then((m) => m.SystemRulesPageComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./admin-settings/admin-settings.component').then((m) => m.AdminSettingsPageComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./user-management/pages/user-management-page/user-management-page.component').then((m) => m.UserManagementPageComponent)
      },
      {
        path: 'users/new',
        loadComponent: () => import('./user-management/pages/admin-user-create-page/admin-user-create-page.component').then((m) => m.AdminUserCreatePageComponent)
      },
      {
        path: 'users/:id',
        loadComponent: () => import('./user-management/pages/admin-user-detail-page/admin-user-detail-page.component').then((m) => m.AdminUserDetailPageComponent)
      },
      {
        path: 'users/:id/edit',
        loadComponent: () => import('./user-management/pages/admin-user-edit-page/admin-user-edit-page.component').then((m) => m.AdminUserEditPageComponent)
      },
      {
        path: 'reclamations',
        loadComponent: () => import('./reclamations/reclamation-management-page.component').then((m) => m.ReclamationManagementPageComponent)
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: '**', redirectTo: 'dashboard' }
    ]
  }
];
