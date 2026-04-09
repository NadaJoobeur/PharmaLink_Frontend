import { Routes } from '@angular/router';

export const patientRoutes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./patient-dashboard/patient-dashboard.component').then(
        (m) => m.PatientDashboardComponent
      ),
  },
];
