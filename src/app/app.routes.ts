import { Routes } from '@angular/router';

export const routes: Routes = [

  // Redirection racine
  {
    path: '',
    redirectTo: 'auth',
    pathMatch: 'full'
  },

  // Auth — routes publiques
  {
    path: 'auth',
    loadChildren: () =>
      import('./pages/auth/auth.routes').then(m => m.authRoutes)
  },
  {
    path: 'pharmacy',
    loadChildren: () =>
      import('./pages/pharmacy/pharmacy.routes').then(m => m.PharmacyRoutes)
  },
  // Wildcard — TOUJOURS EN DERNIER
  {
    path: '**',
    redirectTo: 'auth'
  }
  
];

