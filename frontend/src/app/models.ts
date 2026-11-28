export type AttendanceStatus = 'present' | 'absent' | 'late' | 'on_leave';
export type LeaveRequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthSession {
  token: string;
  expires_at: string;
  user: AppUser;
}

export interface Permission {
  id: number;
  name: string;
  resource: string;
  action: string;
  description: string | null;
}

export interface PermissionPayload {
  name: string;
  resource: string;
  action: string;
  description: string;
}

export interface Role {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
  permission_ids: number[];
  permissions: Permission[];
}

export interface RolePayload {
  name: string;
  description: string;
  active: boolean;
  permission_ids: number[];
}

export interface AppUser {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string | null;
  role_id: number;
  active: boolean;
  role: Role;
}

export interface AppUserPayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role_id: number | null;
  active: boolean;
  password: string;
  password_confirmation: string;
}

export interface Employee {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  department: string | null;
  position: string | null;
  active: boolean;
}

export interface EmployeePayload {
  first_name: string;
  last_name: string;
  email: string;
  department: string;
  position: string;
  active: boolean;
}

export interface LeaveRequest {
  id: number;
  user_id: number;
  start_date: string;
  end_date: string;
  leave_type: string;
  reason: string;
  status: LeaveRequestStatus;
  user?: AppUser;
}

export interface LeaveRequestPayload {
  user_id: number | null;
  start_date: string;
  end_date: string;
  leave_type: string;
  reason: string;
  status: LeaveRequestStatus;
}

export interface AttendanceRecord {
  id: number;
  employee_id: number;
  work_date: string;
  check_in: string | null;
  check_out: string | null;
  status: AttendanceStatus;
  notes: string | null;
  hours_worked: number | null;
  employee?: Employee;
}

export interface AttendancePayload {
  employee_id: number | null;
  work_date: string;
  check_in: string | null;
  check_out: string | null;
  status: AttendanceStatus;
  notes: string;
}

export interface AttendanceSummary {
  work_date: string;
  total_employees: number;
  present: number;
  absent: number;
  late: number;
  on_leave: number;
  total_records: number;
}
