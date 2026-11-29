import { Component, OnInit } from '@angular/core';
import { AttendanceDataService } from '../attendance-data.service';
import { AuthService } from '../auth.service';
import { AppUser, LeaveRequest, LeaveRequestPayload } from '../models';

@Component({
  selector: 'app-leave-requests',
  templateUrl: './leave-requests.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class LeaveRequestsComponent implements OnInit {
  leaveRequests: LeaveRequest[] = [];
  selectedDate = new Date().toISOString().slice(0, 10);
  error = '';
  success = '';

  readonly leaveDisplayedColumns = ['user', 'leave_type', 'start_date', 'end_date', 'status', 'reason'];
  readonly leaveTypes = ['Casual', 'Sick', 'Earned', 'Unpaid', 'Other'];
  private readonly dateFormatter = new Intl.DateTimeFormat('en-CA');

  leaveRequestForm: LeaveRequestPayload = {
    user_id: null,
    start_date: this.selectedDate,
    end_date: this.selectedDate,
    leave_type: 'Casual',
    reason: '',
    status: 'pending'
  };

  constructor(
    private readonly api: AttendanceDataService,
    private readonly auth: AuthService
  ) {}

  get currentUser(): AppUser | null {
    return this.auth.user;
  }

  ngOnInit(): void {
    this.leaveRequestForm.user_id = this.currentUser?.id ?? null;
    this.loadLeaveRequests();
  }

  loadLeaveRequests(): void {
    this.api.getLeaveRequests().subscribe({
      next: leaveRequests => {
        this.leaveRequests = leaveRequests;
      },
      error: () => this.handleError('Unable to load leave requests.')
    });
  }

  createLeaveRequest(): void {
    if (!this.currentUser) {
      this.error = 'Login before creating a leave request.';
      return;
    }

    this.clearMessages();
    const payload: LeaveRequestPayload = {
      ...this.leaveRequestForm,
      start_date: this.formatDate(this.leaveRequestForm.start_date),
      end_date: this.formatDate(this.leaveRequestForm.end_date),
      user_id: this.currentUser.id,
      status: 'pending'
    };

    this.api.createLeaveRequest(payload).subscribe({
      next: leaveRequest => {
        this.leaveRequests = [leaveRequest, ...this.leaveRequests];
        this.leaveRequestForm = {
          user_id: this.currentUser?.id ?? null,
          start_date: this.selectedDate,
          end_date: this.selectedDate,
          leave_type: 'Casual',
          reason: '',
          status: 'pending'
        };
        this.success = 'Leave request submitted.';
      },
      error: () => this.handleError('Unable to create leave request. Start date, end date, type, and reason are required.')
    });
  }

  userName(user: AppUser | undefined): string {
    return user ? user.full_name : 'Unknown user';
  }

  private formatDate(value: string | Date): string {
    return value instanceof Date ? this.dateFormatter.format(value) : value;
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
