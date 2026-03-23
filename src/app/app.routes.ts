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

  // Pharmacy — routes protégées
  // PharmacyLayoutComponent = le shell (sidebar + topbar + router-outlet)
  // Quand on va sur /pharmacy/dashboard :
  //   1. Angular charge PharmacyLayoutComponent (sidebar + topbar s'affichent)
  //   2. Dans le router-outlet de ce shell, il charge PharmacyDashboardComponent
  {
    path: 'pharmacy',
    loadComponent: () =>
      import('./pages/pharmacy/pharmacy-layout/pharmacy-layout.component')
        .then(m => m.PharmacyLayoutComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/pharmacy/pharmacy-dashboard/pharmacy-dashboard.component')
            .then(m => m.PharmacyDashboardComponent)
      },
    ]
  },

  // Wildcard — TOUJOURS EN DERNIER
  {
    path: '**',
    redirectTo: 'auth'
  }

];

