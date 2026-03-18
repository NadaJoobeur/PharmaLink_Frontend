import { Routes } from '@angular/router';
import { ResetPasswordComponent } from './pages/reset-password/reset-password.component';

export const routes: Routes = [

// Auth (public: cette route est accessible à tout le monde,sans avoir bésoin d etre connecté)
  {
    path: 'auth',
    loadChildren: () =>
      import('./pages/auth/auth.routes').then(m => m.authRoutes)
},
{
    path: 'auth/account-type-selection',
    loadChildren: () =>
      import('./pages/auth/auth.routes').then(m => m.authRoutes)
},
{
    path: 'auth/pharmacist-register',
    loadChildren: () =>
      import('./pages/auth/auth.routes').then(m => m.authRoutes)
},
{
  path: 'auth/reset-password/:token',
  component: ResetPasswordComponent
},
    // Default redirect
    { path: '', redirectTo: 'auth', pathMatch: 'full' }, //URL racine de l app,redirection automatique vers auth
    { path: '**', redirectTo: 'auth' }, // Wildcard pour les routes non définies, redirection vers auth

];
