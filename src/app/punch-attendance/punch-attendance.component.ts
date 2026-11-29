import { Component, OnInit } from '@angular/core';
import { AttendanceDataService } from '../attendance-data.service';
import { AuthService } from '../auth.service';
import { AppUser, AttendancePayload, AttendanceRecord, Employee } from '../models';

@Component({
  selector: 'app-punch-attendance',
  templateUrl: './punch-attendance.component.html',
  styleUrls: ['../shared/crud-page.css', './punch-attendance.component.css']
})
export class PunchAttendanceComponent implements OnInit {
  today = this.localDate();
  currentUser: AppUser | null = null;
  employee: Employee | null = null;
  attendanceRecord: AttendanceRecord | null = null;
  loading = false;
  saving = false;
  error = '';
  success = '';

  constructor(
    private readonly api: AttendanceDataService,
    private readonly auth: AuthService
  ) {}

  get employeeName(): string {
    if (!this.employee) {
      return this.currentUser?.full_name ?? 'Employee';
    }
    return `${this.employee.first_name} ${this.employee.last_name}`;
  }

  get statusText(): string {
    if (!this.attendanceRecord) {
      return 'Not punched in';
    }
    if (this.attendanceRecord.check_out) {
      return 'Completed';
    }
    return 'Punched in';
  }

  get canPunchIn(): boolean {
    return !!this.employee && !this.attendanceRecord && !this.loading && !this.saving;
  }

  get canPunchOut(): boolean {
    return !!this.employee && !!this.attendanceRecord?.check_in && !this.attendanceRecord?.check_out && !this.loading && !this.saving;
  }

  ngOnInit(): void {
    this.currentUser = this.auth.user;
    this.loadTodayAttendance();
  }

  loadTodayAttendance(): void {
    this.clearMessages();
    if (!this.currentUser) {
      this.error = 'Login again to punch attendance.';
      return;
    }

    this.loading = true;
    this.api.getEmployees().subscribe({
      next: employees => {
        const email = this.currentUser!.email.trim().toLowerCase();
        this.employee = employees.find(employee => employee.email.trim().toLowerCase() === email) ?? null;
        if (!this.employee) {
          this.loading = false;
          this.error = 'No employee profile is linked to your user email.';
          return;
        }
        this.loadEmployeeAttendanceRecord(this.employee.id);
      },
      error: () => {
        this.loading = false;
        this.error = 'Unable to load employee profile. Refresh the page and try again.';
      }
    });
  }

  punchIn(): void {
    if (!this.employee || this.attendanceRecord) {
      return;
    }

    this.clearMessages();
    this.saving = true;
    const payload: Partial<AttendancePayload> = {
      employee_id: this.employee.id,
      work_date: this.today,
      check_in: this.localTime(),
      status: 'present',
      notes: 'Portal punch in'
    };

    this.api.createAttendanceRecord(payload).subscribe({
      next: record => {
        this.attendanceRecord = record;
        this.success = 'Punch in recorded.';
        this.saving = false;
      },
      error: () => {
        this.saving = false;
        this.error = 'Unable to punch in. Refresh the page and try again.';
      }
    });
  }

  punchOut(): void {
    if (!this.employee || !this.attendanceRecord || this.attendanceRecord.check_out) {
      return;
    }

    this.clearMessages();
    this.saving = true;
    const payload: Partial<AttendancePayload> = {
      check_out: this.localTime(),
      notes: 'Portal punch out'
    };

    this.api.updateAttendanceRecord(this.attendanceRecord.id, payload).subscribe({
      next: record => {
        this.attendanceRecord = record;
        this.success = 'Punch out recorded.';
        this.saving = false;
      },
      error: () => {
        this.saving = false;
        this.error = 'Unable to punch out. Refresh the page and try again.';
      }
    });
  }

  displayTime(value: string | null | undefined): string {
    if (!value) {
      return 'Not recorded';
    }
    if (/^\d{2}:\d{2}(:\d{2})?$/.test(value)) {
      const [hour, minute] = value.split(':');
      return new Date(`${this.today}T${hour}:${minute}:00`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private loadEmployeeAttendanceRecord(employeeId: number): void {
    this.api.getAttendanceRecords(this.today, employeeId).subscribe({
      next: records => {
        this.attendanceRecord = records[0] ?? null;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Unable to load today attendance. Refresh the page and try again.';
      }
    });
  }

  private localDate(date = new Date()): string {
    const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return offsetDate.toISOString().slice(0, 10);
  }

  private localTime(date = new Date()): string {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  private clearMessages(): void {
    this.error = '';
    this.success = '';
  }
}
