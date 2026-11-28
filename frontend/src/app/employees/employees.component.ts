import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AttendanceApiService } from '../attendance-api.service';
import { Employee } from '../models';

@Component({
  selector: 'app-employees',
  templateUrl: './employees.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class EmployeesComponent implements OnInit {
  employees: Employee[] = [];
  loading = false;
  error = '';
  success = '';

  readonly employeeDisplayedColumns = ['name', 'email', 'department', 'position', 'status', 'actions'];

  constructor(
    private readonly api: AttendanceApiService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loading = true;
    this.error = '';
    this.api.getEmployees().subscribe({
      next: employees => {
        this.employees = employees;
        this.loading = false;
      },
      error: () => this.handleError('Unable to load employees. Check that the Rails API is running on port 3000.')
    });
  }

  createEmployee(): void {
    this.router.navigateByUrl('/dashboard/employees/new');
  }

  editEmployee(employee: Employee): void {
    this.router.navigateByUrl(`/dashboard/employees/${employee.id}/edit`);
  }

  deleteEmployee(employee: Employee): void {
    if (!window.confirm(`Delete employee ${employee.first_name} ${employee.last_name}?`)) {
      return;
    }

    this.clearMessages();
    this.api.deleteEmployee(employee.id).subscribe({
      next: () => {
        this.employees = this.employees.filter(existing => existing.id !== employee.id);
        this.success = 'Employee deleted.';
      },
      error: () => this.handleError('Unable to delete employee.')
    });
  }

  fullName(employee: Employee): string {
    return `${employee.first_name} ${employee.last_name}`;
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
