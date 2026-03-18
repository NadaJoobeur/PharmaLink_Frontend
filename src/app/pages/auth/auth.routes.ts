import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { AccountTypeSelectionComponent } from './account-type-selection/account-type-selection.component';
import { PharmacyRegisterComponent } from './pharmacy-register/pharmacy-register.component';
export const authRoutes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {path: 'account-type-selection', component: AccountTypeSelectionComponent },
  {path: 'pharmacist-register', component: PharmacyRegisterComponent },
];
