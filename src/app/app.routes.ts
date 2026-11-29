import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './auth.guard';
import { DashboardComponent } from './dashboard/dashboard.component';
import { LoginComponent } from './login/login.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'summary' },
      { path: 'summary', loadChildren: () => import('./summary/summary.module').then(module => module.SummaryModule) },
      { path: 'punch-attendance', loadChildren: () => import('./punch-attendance/punch-attendance.module').then(module => module.PunchAttendanceModule) },
      { path: 'attendance', loadChildren: () => import('./attendance/attendance.module').then(module => module.AttendanceModule) },
      { path: 'employees', canActivate: [adminGuard], loadChildren: () => import('./employees/employees.module').then(module => module.EmployeesModule) },
      { path: 'employee-attendance', redirectTo: 'employees' },
      { path: 'attendance-records', loadChildren: () => import('./attendance-records/attendance-records.module').then(module => module.AttendanceRecordsModule) },
      { path: 'leave-requests', loadChildren: () => import('./leave-requests/leave-requests.module').then(module => module.LeaveRequestsModule) },
      { path: 'payroll/payslip', loadChildren: () => import('./payroll/payslip.module').then(module => module.PayslipModule) },
      { path: 'users', canActivate: [adminGuard], loadChildren: () => import('./users/users.module').then(module => module.UsersModule) },
      { path: 'roles', canActivate: [adminGuard], loadChildren: () => import('./roles/roles.module').then(module => module.RolesModule) },
      { path: 'permissions', canActivate: [adminGuard], loadChildren: () => import('./permissions/permissions.module').then(module => module.PermissionsModule) }
    ]
  },
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: '**', redirectTo: 'dashboard' }
];
