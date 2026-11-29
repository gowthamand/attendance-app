import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { AppUser, AppUserPayload, AttendancePayload, AttendanceRecord, AttendanceSummary, AuthSession, Employee, EmployeePayload, LeaveRequest, LeaveRequestPayload, LoginPayload, Permission, PermissionPayload, Role, RolePayload } from './models';

function apiBaseUrl(endpoint: string): string {
  const value = endpoint.trim().replace(/^(API_URL|BACKEND_ENDPOINT)\s*=\s*/, '').trim().replace(/^['"]|['"]$/g, '').replace(/\/$/, '');
  if (!value) {
    return '';
  }
  return value.endsWith('/api/v1') ? value : `${value}/api/v1`;
}

export const API_BASE_URL = apiBaseUrl(environment.backendEndpoint);

@Injectable({ providedIn: 'root' })
export class AttendanceDataService {
  private readonly baseUrl = API_BASE_URL;

  constructor(private readonly http: HttpClient) {}

  login(credentials: LoginPayload): Observable<AuthSession> {
    return this.http.post<AuthSession>(`${this.baseUrl}/login`, credentials);
  }

  logout(): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/session`);
  }

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.baseUrl}/employees`);
  }

  getEmployee(employeeId: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.baseUrl}/employees/${employeeId}`);
  }

  createEmployee(employee: EmployeePayload): Observable<Employee> {
    return this.http.post<Employee>(`${this.baseUrl}/employees`, { employee });
  }

  updateEmployee(employeeId: number, employee: EmployeePayload): Observable<Employee> {
    return this.http.patch<Employee>(`${this.baseUrl}/employees/${employeeId}`, { employee });
  }

  deleteEmployee(employeeId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/employees/${employeeId}`);
  }

  getAttendanceRecords(workDate: string, employeeId?: number): Observable<AttendanceRecord[]> {
    let params = new HttpParams().set('work_date', workDate);
    if (employeeId) {
      params = params.set('employee_id', employeeId);
    }
    return this.http.get<AttendanceRecord[]>(`${this.baseUrl}/attendance_records`, { params });
  }

  createAttendanceRecord(attendanceRecord: Partial<AttendancePayload>): Observable<AttendanceRecord> {
    return this.http.post<AttendanceRecord>(`${this.baseUrl}/attendance_records`, { attendance_record: attendanceRecord });
  }

  updateAttendanceRecord(attendanceRecordId: number, attendanceRecord: Partial<AttendancePayload>): Observable<AttendanceRecord> {
    return this.http.patch<AttendanceRecord>(`${this.baseUrl}/attendance_records/${attendanceRecordId}`, { attendance_record: attendanceRecord });
  }

  getSummary(workDate: string): Observable<AttendanceSummary> {
    const params = new HttpParams().set('work_date', workDate);
    return this.http.get<AttendanceSummary>(`${this.baseUrl}/attendance_records/summary`, { params });
  }

  getLeaveRequests(): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(`${this.baseUrl}/leave_requests`);
  }

  createLeaveRequest(leaveRequest: LeaveRequestPayload): Observable<LeaveRequest> {
    return this.http.post<LeaveRequest>(`${this.baseUrl}/leave_requests`, { leave_request: leaveRequest });
  }

  getUsers(): Observable<AppUser[]> {
    return this.http.get<AppUser[]>(`${this.baseUrl}/users`);
  }

  getUser(userId: number): Observable<AppUser> {
    return this.http.get<AppUser>(`${this.baseUrl}/users/${userId}`);
  }

  createUser(user: AppUserPayload): Observable<AppUser> {
    return this.http.post<AppUser>(`${this.baseUrl}/users`, { user });
  }

  updateUser(userId: number, user: Partial<AppUserPayload>): Observable<AppUser> {
    return this.http.patch<AppUser>(`${this.baseUrl}/users/${userId}`, { user });
  }

  deleteUser(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/users/${userId}`);
  }

  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.baseUrl}/roles`);
  }

  getRole(roleId: number): Observable<Role> {
    return this.http.get<Role>(`${this.baseUrl}/roles/${roleId}`);
  }

  createRole(role: RolePayload): Observable<Role> {
    return this.http.post<Role>(`${this.baseUrl}/roles`, { role });
  }

  updateRole(roleId: number, role: RolePayload): Observable<Role> {
    return this.http.patch<Role>(`${this.baseUrl}/roles/${roleId}`, { role });
  }

  deleteRole(roleId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/roles/${roleId}`);
  }

  getPermissions(): Observable<Permission[]> {
    return this.http.get<Permission[]>(`${this.baseUrl}/permissions`);
  }

  getPermission(permissionId: number): Observable<Permission> {
    return this.http.get<Permission>(`${this.baseUrl}/permissions/${permissionId}`);
  }

  createPermission(permission: PermissionPayload): Observable<Permission> {
    return this.http.post<Permission>(`${this.baseUrl}/permissions`, { permission });
  }

  updatePermission(permissionId: number, permission: PermissionPayload): Observable<Permission> {
    return this.http.patch<Permission>(`${this.baseUrl}/permissions/${permissionId}`, { permission });
  }

  deletePermission(permissionId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/permissions/${permissionId}`);
  }
}
