import { Component, OnInit } from '@angular/core';
import { AttendanceApiService } from '../attendance-api.service';
import { AttendancePayload, AttendanceStatus, Employee } from '../models';

@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class AttendanceComponent implements OnInit {
  employees: Employee[] = [];
  selectedDate = new Date().toISOString().slice(0, 10);
  error = '';
  success = '';

  readonly statuses: AttendanceStatus[] = ['present', 'absent', 'late', 'on_leave'];

  attendanceForm: AttendancePayload = {
    employee_id: null,
    work_date: this.selectedDate,
    check_in: '',
    check_out: '',
    status: 'present',
    notes: ''
  };

  constructor(private readonly api: AttendanceApiService) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.api.getEmployees().subscribe({
      next: employees => {
        this.employees = employees;
        if (!this.attendanceForm.employee_id && employees.length > 0) {
          this.attendanceForm.employee_id = employees[0].id;
        }
      },
      error: () => this.handleError('Unable to load employees. Check that the Rails API is running on port 3000.')
    });
  }

  createAttendanceRecord(): void {
    if (!this.attendanceForm.employee_id) {
      this.error = 'Select an employee before adding attendance.';
      return;
    }

    this.clearMessages();
    const payload: AttendancePayload = {
      ...this.attendanceForm,
      work_date: this.selectedDate,
      check_in: this.attendanceForm.check_in || null,
      check_out: this.attendanceForm.check_out || null
    };

    this.api.createAttendanceRecord(payload).subscribe({
      next: () => {
        this.attendanceForm = {
          employee_id: this.attendanceForm.employee_id,
          work_date: this.selectedDate,
          check_in: '',
          check_out: '',
          status: 'present',
          notes: ''
        };
        this.success = 'Attendance record added.';
      },
      error: () => this.handleError('Unable to add attendance. Each employee can have only one record per date.')
    });
  }

  statusLabel(status: AttendanceStatus): string {
    return status.replace('_', ' ');
  }

  private clearMessages(): void {
    this.error = '';
    this.success = '';
  }

  private handleError(message: string): void {
    this.success = '';
    this.error = message;
  }
}
