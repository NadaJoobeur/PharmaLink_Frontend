import { Routes } from '@angular/router';

import { AdminShellComponent } from './admin-shell/admin-shell.component';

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
        path: 'statistics',
        loadComponent: () => import('./statistics/statistics-page.component').then((m) => m.StatisticsPageComponent)
      },
      {
        path: 'rules',
        loadComponent: () => import('./system-rules/system-rules-page.component').then((m) => m.SystemRulesPageComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./user-management/user-management-page.component').then((m) => m.UserManagementPageComponent)
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: '**', redirectTo: 'dashboard' }
    ]
  }
];
