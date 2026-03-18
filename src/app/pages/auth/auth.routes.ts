import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { AccountTypeSelectionComponent } from './account-type-selection/account-type-selection.component';
import { PharmacyRegisterComponent } from './pharmacy-register/pharmacy-register.component';
import { PatientRegisterComponent } from './patient-register/patient-register.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
export const authRoutes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {path: 'account-type-selection', component: AccountTypeSelectionComponent },
  {path: 'patient-register', component: PatientRegisterComponent },
  {path: 'pharmacist-register', component: PharmacyRegisterComponent },
  {path: 'forgot-password', component: ForgotPasswordComponent },
];
