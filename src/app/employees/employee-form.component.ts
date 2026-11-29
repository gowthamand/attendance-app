import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AttendanceDataService } from '../attendance-data.service';
import { EmployeePayload } from '../models';

@Component({
  selector: 'app-employee-form',
  templateUrl: './employee-form.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class EmployeeFormComponent implements OnInit {
  loading = false;
  error = '';
  success = '';
  editingEmployeeId: number | null = null;

  employeeForm: EmployeePayload = {
    first_name: '',
    last_name: '',
    email: '',
    department: '',
    position: '',
    active: true
  };

  constructor(
    private readonly api: AttendanceDataService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.editingEmployeeId = id ? Number(id) : null;
    if (this.editingEmployeeId) {
      this.loadEmployee(this.editingEmployeeId);
    }
  }

  loadEmployee(employeeId: number): void {
    this.loading = true;
    this.api.getEmployee(employeeId).subscribe({
      next: employee => {
        this.employeeForm = {
          first_name: employee.first_name,
          last_name: employee.last_name,
          email: employee.email,
          department: employee.department || '',
          position: employee.position || '',
          active: employee.active
        };
        this.loading = false;
      },
      error: () => this.handleError('Unable to load employee.')
    });
  }

  saveEmployee(): void {
    this.clearMessages();
    const request = this.editingEmployeeId
      ? this.api.updateEmployee(this.editingEmployeeId, this.employeeForm)
      : this.api.createEmployee(this.employeeForm);

    request.subscribe({
      next: () => {
        this.router.navigateByUrl('/dashboard/employees');
      },
      error: () => this.handleError('Unable to save employee. Email must be unique and required fields must be filled.')
    });
  }

  cancel(): void {
    this.router.navigateByUrl('/dashboard/employees');
  }

  private clearMessages(): void {
    this.error = '';
    this.success = '';
  }

  private handleError(message: string): void {
    this.loading = false;
    this.success = '';
    this.error = message;
  }
}
