import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { AppUser, AppUserPayload, AttendancePayload, AttendanceRecord, AttendanceSummary, AuthSession, Employee, EmployeePayload, LeaveRequest, LeaveRequestPayload, LoginPayload, Permission, PermissionPayload, Role, RolePayload } from './models';

type StateKey = 'users' | 'roles' | 'permissions' | 'employees' | 'attendance_records' | 'leave_requests';

type StoredRole = Omit<Role, 'permissions'>;
type StoredAttendanceRecord = Omit<AttendanceRecord, 'employee'>;
type StoredLeaveRequest = Omit<LeaveRequest, 'user'>;

interface StoredUser {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  role_id: number;
  active: boolean;
  password: string;
}

interface LocalState {
  users: StoredUser[];
  roles: StoredRole[];
  permissions: Permission[];
  employees: Employee[];
  attendance_records: StoredAttendanceRecord[];
  leave_requests: StoredLeaveRequest[];
  meta: Record<StateKey, number>;
}

const STORAGE_KEY = 'attendance.local-data.v1';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class AttendanceDataService {
  login(credentials: LoginPayload): Observable<AuthSession> {
    const state = this.readState();
    const user = state.users.find(existing => existing.email.toLowerCase() === credentials.email.trim().toLowerCase() && existing.password === credentials.password && existing.active);
    if (!user) {
      return this.failure('Invalid email or password.');
    }

    return this.success({
      token: crypto.randomUUID(),
      expires_at: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
      user: this.toUser(state, user)
    });
  }

  logout(): Observable<void> {
    return of(undefined);
  }

  getEmployees(): Observable<Employee[]> {
    return this.success(this.readState().employees);
  }

  getEmployee(employeeId: number): Observable<Employee> {
    const employee = this.readState().employees.find(existing => existing.id === employeeId);
    return employee ? this.success(employee) : this.failure('Employee not found.');
  }

  createEmployee(employee: EmployeePayload): Observable<Employee> {
    const state = this.readState();
    const email = employee.email.trim().toLowerCase();
    if (!employee.first_name.trim() || !employee.last_name.trim() || !email) {
      return this.failure('Employee first name, last name, and email are required.');
    }
    if (state.employees.some(existing => existing.email.toLowerCase() === email)) {
      return this.failure('Employee email must be unique.');
    }

    const record: Employee = {
      id: this.nextId(state, 'employees'),
      first_name: employee.first_name.trim(),
      last_name: employee.last_name.trim(),
      email,
      department: employee.department.trim() || null,
      position: employee.position.trim() || null,
      active: employee.active
    };
    state.employees.push(record);
    this.writeState(state);
    return this.success(record);
  }

  updateEmployee(employeeId: number, employee: EmployeePayload): Observable<Employee> {
    const state = this.readState();
    const index = state.employees.findIndex(existing => existing.id === employeeId);
    const email = employee.email.trim().toLowerCase();
    if (index === -1) {
      return this.failure('Employee not found.');
    }
    if (!employee.first_name.trim() || !employee.last_name.trim() || !email) {
      return this.failure('Employee first name, last name, and email are required.');
    }
    if (state.employees.some(existing => existing.id !== employeeId && existing.email.toLowerCase() === email)) {
      return this.failure('Employee email must be unique.');
    }

    const updated: Employee = {
      id: employeeId,
      first_name: employee.first_name.trim(),
      last_name: employee.last_name.trim(),
      email,
      department: employee.department.trim() || null,
      position: employee.position.trim() || null,
      active: employee.active
    };
    state.employees[index] = updated;
    this.writeState(state);
    return this.success(updated);
  }

  deleteEmployee(employeeId: number): Observable<void> {
    const state = this.readState();
    state.employees = state.employees.filter(existing => existing.id !== employeeId);
    state.attendance_records = state.attendance_records.filter(existing => existing.employee_id !== employeeId);
    this.writeState(state);
    return of(undefined);
  }

  getAttendanceRecords(workDate: string): Observable<AttendanceRecord[]> {
    const state = this.readState();
    return this.success(state.attendance_records.filter(record => record.work_date === workDate).map(record => this.toAttendanceRecord(state, record)));
  }

  createAttendanceRecord(attendanceRecord: AttendancePayload): Observable<AttendanceRecord> {
    const state = this.readState();
    if (!attendanceRecord.employee_id || !attendanceRecord.work_date) {
      return this.failure('Employee and work date are required.');
    }
    if (!state.employees.some(employee => employee.id === attendanceRecord.employee_id)) {
      return this.failure('Employee not found.');
    }
    if (state.attendance_records.some(record => record.employee_id === attendanceRecord.employee_id && record.work_date === attendanceRecord.work_date)) {
      return this.failure('Attendance already exists for this employee and date.');
    }

    const record: StoredAttendanceRecord = {
      id: this.nextId(state, 'attendance_records'),
      employee_id: attendanceRecord.employee_id,
      work_date: attendanceRecord.work_date,
      check_in: attendanceRecord.check_in || null,
      check_out: attendanceRecord.check_out || null,
      status: attendanceRecord.status,
      notes: attendanceRecord.notes.trim() || null,
      hours_worked: this.hoursWorked(attendanceRecord.check_in, attendanceRecord.check_out)
    };
    state.attendance_records.unshift(record);
    this.writeState(state);
    return this.success(this.toAttendanceRecord(state, record));
  }

  getSummary(workDate: string): Observable<AttendanceSummary> {
    const state = this.readState();
    const records = state.attendance_records.filter(record => record.work_date === workDate);
    return this.success({
      work_date: workDate,
      total_employees: state.employees.filter(employee => employee.active).length,
      present: records.filter(record => record.status === 'present').length,
      absent: records.filter(record => record.status === 'absent').length,
      late: records.filter(record => record.status === 'late').length,
      on_leave: records.filter(record => record.status === 'on_leave').length,
      total_records: records.length
    });
  }

  getLeaveRequests(): Observable<LeaveRequest[]> {
    const state = this.readState();
    return this.success(state.leave_requests.map(leaveRequest => this.toLeaveRequest(state, leaveRequest)));
  }

  createLeaveRequest(leaveRequest: LeaveRequestPayload): Observable<LeaveRequest> {
    const state = this.readState();
    if (!leaveRequest.user_id || !leaveRequest.start_date || !leaveRequest.end_date || !leaveRequest.leave_type.trim() || !leaveRequest.reason.trim()) {
      return this.failure('Leave request fields are required.');
    }
    if (!state.users.some(user => user.id === leaveRequest.user_id)) {
      return this.failure('User not found.');
    }

    const record: StoredLeaveRequest = {
      id: this.nextId(state, 'leave_requests'),
      user_id: leaveRequest.user_id,
      start_date: leaveRequest.start_date,
      end_date: leaveRequest.end_date,
      leave_type: leaveRequest.leave_type.trim(),
      reason: leaveRequest.reason.trim(),
      status: leaveRequest.status
    };
    state.leave_requests.unshift(record);
    this.writeState(state);
    return this.success(this.toLeaveRequest(state, record));
  }

  getUsers(): Observable<AppUser[]> {
    const state = this.readState();
    return this.success(state.users.map(user => this.toUser(state, user)));
  }

  getUser(userId: number): Observable<AppUser> {
    const state = this.readState();
    const user = state.users.find(existing => existing.id === userId);
    return user ? this.success(this.toUser(state, user)) : this.failure('User not found.');
  }

  createUser(user: AppUserPayload): Observable<AppUser> {
    const state = this.readState();
    const validationError = this.validateUserPayload(state, user);
    if (validationError) {
      return this.failure(validationError);
    }

    const record: StoredUser = {
      id: this.nextId(state, 'users'),
      first_name: user.first_name.trim(),
      last_name: user.last_name.trim(),
      email: user.email.trim().toLowerCase(),
      phone: user.phone.trim() || null,
      role_id: user.role_id!,
      active: user.active,
      password: user.password
    };
    state.users.push(record);
    this.writeState(state);
    return this.success(this.toUser(state, record));
  }

  updateUser(userId: number, user: Partial<AppUserPayload>): Observable<AppUser> {
    const state = this.readState();
    const existing = state.users.find(record => record.id === userId);
    if (!existing) {
      return this.failure('User not found.');
    }

    const updated: StoredUser = {
      ...existing,
      first_name: user.first_name?.trim() || existing.first_name,
      last_name: user.last_name?.trim() || existing.last_name,
      email: user.email?.trim().toLowerCase() || existing.email,
      phone: user.phone !== undefined ? user.phone.trim() || null : existing.phone,
      role_id: user.role_id ?? existing.role_id,
      active: user.active ?? existing.active
    };
    if (!updated.first_name || !updated.last_name || !updated.email || !updated.role_id) {
      return this.failure('User first name, last name, email, and role are required.');
    }
    if (!state.roles.some(role => role.id === updated.role_id)) {
      return this.failure('Role not found.');
    }
    if (state.users.some(record => record.id !== userId && record.email.toLowerCase() === updated.email)) {
      return this.failure('User email must be unique.');
    }
    if (user.password !== undefined || user.password_confirmation !== undefined) {
      if (!user.password || user.password !== user.password_confirmation) {
        return this.failure('Password must be present and match confirmation.');
      }
      updated.password = user.password;
    }

    state.users = state.users.map(record => record.id === userId ? updated : record);
    this.writeState(state);
    return this.success(this.toUser(state, updated));
  }

  deleteUser(userId: number): Observable<void> {
    const state = this.readState();
    state.users = state.users.filter(existing => existing.id !== userId);
    state.leave_requests = state.leave_requests.filter(existing => existing.user_id !== userId);
    this.writeState(state);
    return of(undefined);
  }

  getRoles(): Observable<Role[]> {
    const state = this.readState();
    return this.success(state.roles.map(role => this.toRole(state, role)));
  }

  getRole(roleId: number): Observable<Role> {
    const state = this.readState();
    const role = state.roles.find(existing => existing.id === roleId);
    return role ? this.success(this.toRole(state, role)) : this.failure('Role not found.');
  }

  createRole(role: RolePayload): Observable<Role> {
    const state = this.readState();
    if (!role.name.trim()) {
      return this.failure('Role name is required.');
    }
    if (state.roles.some(existing => existing.name.toLowerCase() === role.name.trim().toLowerCase())) {
      return this.failure('Role name must be unique.');
    }

    const record: StoredRole = {
      id: this.nextId(state, 'roles'),
      name: role.name.trim(),
      description: role.description.trim() || null,
      active: role.active,
      permission_ids: this.validPermissionIds(state, role.permission_ids)
    };
    state.roles.push(record);
    this.writeState(state);
    return this.success(this.toRole(state, record));
  }

  updateRole(roleId: number, role: RolePayload): Observable<Role> {
    const state = this.readState();
    const existing = state.roles.find(record => record.id === roleId);
    if (!existing) {
      return this.failure('Role not found.');
    }
    if (roleId === 1 && (role.name.trim() !== 'Admin' || !role.active)) {
      return this.failure('Admin role cannot be renamed or deactivated.');
    }
    if (!role.name.trim()) {
      return this.failure('Role name is required.');
    }
    if (state.roles.some(record => record.id !== roleId && record.name.toLowerCase() === role.name.trim().toLowerCase())) {
      return this.failure('Role name must be unique.');
    }

    const updated: StoredRole = {
      ...existing,
      name: role.name.trim(),
      description: role.description.trim() || null,
      active: role.active,
      permission_ids: this.validPermissionIds(state, role.permission_ids)
    };
    state.roles = state.roles.map(record => record.id === roleId ? updated : record);
    this.writeState(state);
    return this.success(this.toRole(state, updated));
  }

  deleteRole(roleId: number): Observable<void> {
    const state = this.readState();
    if (roleId === 1 || state.users.some(user => user.role_id === roleId)) {
      return this.failure('Role cannot be deleted.');
    }
    state.roles = state.roles.filter(role => role.id !== roleId);
    this.writeState(state);
    return of(undefined);
  }

  getPermissions(): Observable<Permission[]> {
    return this.success(this.readState().permissions);
  }

  getPermission(permissionId: number): Observable<Permission> {
    const permission = this.readState().permissions.find(existing => existing.id === permissionId);
    return permission ? this.success(permission) : this.failure('Permission not found.');
  }

  createPermission(permission: PermissionPayload): Observable<Permission> {
    const state = this.readState();
    const validationError = this.validatePermissionPayload(state, permission);
    if (validationError) {
      return this.failure(validationError);
    }

    const record: Permission = {
      id: this.nextId(state, 'permissions'),
      name: permission.name.trim(),
      resource: permission.resource.trim(),
      action: permission.action.trim(),
      description: permission.description.trim() || null
    };
    state.permissions.push(record);
    this.writeState(state);
    return this.success(record);
  }

  updatePermission(permissionId: number, permission: PermissionPayload): Observable<Permission> {
    const state = this.readState();
    const index = state.permissions.findIndex(existing => existing.id === permissionId);
    if (index === -1) {
      return this.failure('Permission not found.');
    }
    const validationError = this.validatePermissionPayload(state, permission, permissionId);
    if (validationError) {
      return this.failure(validationError);
    }

    const updated: Permission = {
      id: permissionId,
      name: permission.name.trim(),
      resource: permission.resource.trim(),
      action: permission.action.trim(),
      description: permission.description.trim() || null
    };
    state.permissions[index] = updated;
    this.writeState(state);
    return this.success(updated);
  }

  deletePermission(permissionId: number): Observable<void> {
    const state = this.readState();
    state.permissions = state.permissions.filter(permission => permission.id !== permissionId);
    state.roles = state.roles.map(role => ({ ...role, permission_ids: role.permission_ids.filter(id => id !== permissionId) }));
    this.writeState(state);
    return of(undefined);
  }

  private readState(): LocalState {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored) as LocalState;
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    const state = this.defaultState();
    this.writeState(state);
    return state;
  }

  private writeState(state: LocalState): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  private defaultState(): LocalState {
    const today = new Date().toISOString().slice(0, 10);
    const permissions: Permission[] = [
      { id: 1, name: 'Employees Read', resource: 'employees', action: 'read', description: 'View employees' },
      { id: 2, name: 'Employees Manage', resource: 'employees', action: 'manage', description: 'Create, update, and delete employees' },
      { id: 3, name: 'Attendance Manage', resource: 'attendance', action: 'manage', description: 'Manage attendance records' },
      { id: 4, name: 'Leave Requests Manage', resource: 'leave_requests', action: 'manage', description: 'Manage leave requests' },
      { id: 5, name: 'Users Manage', resource: 'users', action: 'manage', description: 'Manage users' },
      { id: 6, name: 'Roles Manage', resource: 'roles', action: 'manage', description: 'Manage roles' },
      { id: 7, name: 'Permissions Manage', resource: 'permissions', action: 'manage', description: 'Manage permissions' }
    ];
    const roles: StoredRole[] = [
      { id: 1, name: 'Admin', description: 'Full system access', active: true, permission_ids: permissions.map(permission => permission.id) },
      { id: 2, name: 'Employee', description: 'Self-service attendance and leave access', active: true, permission_ids: [1, 3, 4] }
    ];
    const users: StoredUser[] = [
      { id: 1, first_name: 'Admin', last_name: 'User', email: 'admin@example.com', phone: '9999999999', role_id: 1, active: true, password: 'password123' },
      { id: 2, first_name: 'Demo', last_name: 'Employee', email: 'employee@example.com', phone: '8888888888', role_id: 2, active: true, password: 'password123' }
    ];
    const employees: Employee[] = [
      { id: 1, first_name: 'Aarav', last_name: 'Sharma', email: 'aarav.sharma@example.com', department: 'Engineering', position: 'Frontend Developer', active: true },
      { id: 2, first_name: 'Maya', last_name: 'Iyer', email: 'maya.iyer@example.com', department: 'Human Resources', position: 'HR Manager', active: true },
      { id: 3, first_name: 'Rohan', last_name: 'Mehta', email: 'rohan.mehta@example.com', department: 'Finance', position: 'Analyst', active: true }
    ];
    const attendance_records: StoredAttendanceRecord[] = [
      { id: 1, employee_id: 1, work_date: today, check_in: '09:00', check_out: '17:30', status: 'present', notes: 'On time', hours_worked: 8.5 },
      { id: 2, employee_id: 2, work_date: today, check_in: '09:45', check_out: '17:30', status: 'late', notes: 'Traffic delay', hours_worked: 7.75 }
    ];
    const leave_requests: StoredLeaveRequest[] = [
      { id: 1, user_id: 2, start_date: today, end_date: today, leave_type: 'Casual', reason: 'Personal work', status: 'pending' }
    ];

    return {
      users,
      roles,
      permissions,
      employees,
      attendance_records,
      leave_requests,
      meta: { users: 3, roles: 3, permissions: 8, employees: 4, attendance_records: 3, leave_requests: 2 }
    };
  }

  private toRole(state: LocalState, role: StoredRole): Role {
    return { ...role, permission_ids: [...role.permission_ids], permissions: state.permissions.filter(permission => role.permission_ids.includes(permission.id)) };
  }

  private toUser(state: LocalState, user: StoredUser): AppUser {
    const role = state.roles.find(record => record.id === user.role_id) ?? state.roles[0] ?? { id: 0, name: 'Employee', description: null, active: true, permission_ids: [] };
    return { id: user.id, first_name: user.first_name, last_name: user.last_name, full_name: `${user.first_name} ${user.last_name}`, email: user.email, phone: user.phone, role_id: user.role_id, active: user.active, role: this.toRole(state, role) };
  }

  private toAttendanceRecord(state: LocalState, record: StoredAttendanceRecord): AttendanceRecord {
    return { ...record, employee: state.employees.find(employee => employee.id === record.employee_id) };
  }

  private toLeaveRequest(state: LocalState, leaveRequest: StoredLeaveRequest): LeaveRequest {
    const user = state.users.find(record => record.id === leaveRequest.user_id);
    return { ...leaveRequest, user: user ? this.toUser(state, user) : undefined };
  }

  private nextId(state: LocalState, key: StateKey): number {
    const id = state.meta[key];
    state.meta[key] += 1;
    return id;
  }

  private validateUserPayload(state: LocalState, user: AppUserPayload): string {
    if (!user.first_name.trim() || !user.last_name.trim() || !user.email.trim() || !user.role_id || !user.password) {
      return 'User first name, last name, email, role, and password are required.';
    }
    if (user.password !== user.password_confirmation) {
      return 'Password must match confirmation.';
    }
    if (!state.roles.some(role => role.id === user.role_id)) {
      return 'Role not found.';
    }
    if (state.users.some(existing => existing.email.toLowerCase() === user.email.trim().toLowerCase())) {
      return 'User email must be unique.';
    }
    return '';
  }

  private validatePermissionPayload(state: LocalState, permission: PermissionPayload, permissionId?: number): string {
    if (!permission.name.trim() || !permission.resource.trim() || !permission.action.trim()) {
      return 'Permission name, resource, and action are required.';
    }
    if (state.permissions.some(existing => existing.id !== permissionId && existing.name.toLowerCase() === permission.name.trim().toLowerCase())) {
      return 'Permission name must be unique.';
    }
    if (state.permissions.some(existing => existing.id !== permissionId && existing.resource.toLowerCase() === permission.resource.trim().toLowerCase() && existing.action.toLowerCase() === permission.action.trim().toLowerCase())) {
      return 'Permission resource and action must be unique.';
    }
    return '';
  }

  private validPermissionIds(state: LocalState, permissionIds: number[]): number[] {
    return permissionIds.filter(id => state.permissions.some(permission => permission.id === id));
  }

  private hoursWorked(checkIn: string | null, checkOut: string | null): number | null {
    if (!checkIn || !checkOut) {
      return null;
    }
    const [inHours, inMinutes] = checkIn.split(':').map(Number);
    const [outHours, outMinutes] = checkOut.split(':').map(Number);
    if ([inHours, inMinutes, outHours, outMinutes].some(value => Number.isNaN(value))) {
      return null;
    }
    const minutes = (outHours * 60 + outMinutes) - (inHours * 60 + inMinutes);
    return minutes > 0 ? Math.round((minutes / 60) * 100) / 100 : null;
  }

  private success<T>(value: T): Observable<T> {
    return of(JSON.parse(JSON.stringify(value)) as T);
  }

  private failure<T>(message: string): Observable<T> {
    return throwError(() => new Error(message));
  }
}
