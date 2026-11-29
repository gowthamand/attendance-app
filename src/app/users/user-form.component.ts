import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AttendanceDataService } from '../attendance-data.service';
import { AppUserPayload, Role } from '../models';

@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class UserFormComponent implements OnInit {
  roles: Role[] = [];
  loading = false;
  error = '';
  success = '';
  editingUserId: number | null = null;

  userForm: AppUserPayload = {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    role_id: null,
    active: true,
    password: '',
    password_confirmation: ''
  };

  constructor(
    private readonly api: AttendanceDataService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.editingUserId = id ? Number(id) : null;
    this.loadRoles();
  }

  loadRoles(): void {
    this.loading = true;
    this.api.getRoles().subscribe({
      next: roles => {
        this.roles = roles;
        if (!this.userForm.role_id && roles.length > 0) {
          this.userForm.role_id = roles[0].id;
        }
        if (this.editingUserId) {
          this.loadUser(this.editingUserId);
        } else {
          this.loading = false;
        }
      },
      error: () => this.handleError('Unable to load roles.')
    });
  }

  loadUser(userId: number): void {
    this.api.getUser(userId).subscribe({
      next: user => {
        this.userForm = {
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
          phone: user.phone || '',
          role_id: user.role_id,
          active: user.active,
          password: '',
          password_confirmation: ''
        };
        this.loading = false;
      },
      error: () => this.handleError('Unable to load user.')
    });
  }

  saveUser(): void {
    if (!this.userForm.role_id) {
      this.error = 'Select a role before saving a user.';
      return;
    }

    this.clearMessages();
    const payload: Partial<AppUserPayload> = { ...this.userForm };
    if (this.editingUserId && !payload.password) {
      delete payload.password;
      delete payload.password_confirmation;
    }

    const request = this.editingUserId
      ? this.api.updateUser(this.editingUserId, payload)
      : this.api.createUser(this.userForm);

    request.subscribe({
      next: () => {
        this.router.navigateByUrl('/dashboard/users');
      },
      error: () => this.handleError('Unable to save user. Email must be unique, password must match, and required fields must be filled.')
    });
  }

  cancel(): void {
    this.router.navigateByUrl('/dashboard/users');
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
