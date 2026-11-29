import { Component, OnInit } from '@angular/core';
import { AttendanceDataService } from '../attendance-data.service';
import { AttendanceRecord, AttendanceStatus, Employee } from '../models';

@Component({
  selector: 'app-attendance-records',
  templateUrl: './attendance-records.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class AttendanceRecordsComponent implements OnInit {
  records: AttendanceRecord[] = [];
  selectedDate = new Date().toISOString().slice(0, 10);
  loading = false;
  error = '';

  readonly displayedColumns = ['employee', 'department', 'status', 'check_in', 'check_out', 'hours_worked', 'notes'];

  constructor(private readonly api: AttendanceDataService) {}

  ngOnInit(): void {
    this.loadAttendanceData();
  }

  loadAttendanceData(): void {
    this.loading = true;
    this.error = '';
    this.api.getAttendanceRecords(this.selectedDate).subscribe({
      next: records => {
        this.records = records;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Unable to load attendance records.';
      }
    });
  }

  fullName(employee: Employee | undefined): string {
    return employee ? `${employee.first_name} ${employee.last_name}` : 'Unknown employee';
  }

  statusLabel(status: AttendanceStatus): string {
    return status.replace('_', ' ');
  }
}
