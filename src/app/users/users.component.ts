import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AttendanceDataService } from '../attendance-data.service';
import { AppUser } from '../models';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class UsersComponent implements OnInit {
  users: AppUser[] = [];
  loading = false;
  error = '';
  success = '';

  readonly userDisplayedColumns = ['name', 'email', 'phone', 'role', 'status', 'actions'];

  constructor(
    private readonly api: AttendanceDataService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = '';
    this.api.getUsers().subscribe({
      next: users => {
        this.users = users;
        this.loading = false;
      },
      error: () => this.handleError('Unable to load users.')
    });
  }

  createUser(): void {
    this.router.navigateByUrl('/dashboard/users/new');
  }

  editUser(user: AppUser): void {
    this.router.navigateByUrl(`/dashboard/users/${user.id}/edit`);
  }

  deleteUser(user: AppUser): void {
    if (!window.confirm(`Delete user ${user.full_name}?`)) {
      return;
    }

    this.clearMessages();
    this.api.deleteUser(user.id).subscribe({
      next: () => {
        this.users = this.users.filter(existing => existing.id !== user.id);
        this.success = 'User deleted.';
      },
      error: () => this.handleError('Unable to delete user.')
    });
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
