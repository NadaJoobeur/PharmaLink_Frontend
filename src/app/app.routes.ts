import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth',
    pathMatch: 'full',
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./pages/auth/auth.routes').then((m) => m.authRoutes),
  },
  {
    path: 'patient',
    loadChildren: () =>
      import('./pages/patient/patient.routes').then((m) => m.patientRoutes),
  },
  {
    path: 'pharmacy',
    loadChildren: () =>
      import('./pages/pharmacy/pharmacy.routes').then((m) => m.PharmacyRoutes),
  },
  {
    path: 'admin',
    loadChildren: () =>
      import('./pages/admin/admin.routes').then((m) => m.adminRoutes),
  },
  { path: '**', redirectTo: 'auth' },
];
