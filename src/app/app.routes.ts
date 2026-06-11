import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { LoginComponent } from './pages/login.component';
import { LayoutComponent } from './components/layout.component';
import { EmployeeListComponent } from './pages/employee-list.component';
import { EmployeeFormComponent } from './pages/employee-form.component';
import { EmployeeDetailsComponent } from './pages/employee-details.component';
import { EmployeePrintComponent } from './pages/employee-print.component';
import { QualificationsComponent } from './pages/qualifications.component';
import { LeaveTypesComponent } from './pages/leave-types.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'employees', pathMatch: 'full' },
      { path: 'employees', component: EmployeeListComponent },
      { path: 'employees/new', component: EmployeeFormComponent },
      { path: 'employees/:id', component: EmployeeDetailsComponent },
      { path: 'employees/:id/edit', component: EmployeeFormComponent },
      { path: 'qualifications', component: QualificationsComponent },
      { path: 'leaves', component: LeaveTypesComponent }
    ]
  },
  { path: 'employees/:id/print', component: EmployeePrintComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'employees' }
];
