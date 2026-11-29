import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AttendanceDataService } from '../attendance-data.service';
import { Role } from '../models';

@Component({
  selector: 'app-roles',
  templateUrl: './roles.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class RolesComponent implements OnInit {
  roles: Role[] = [];
  loading = false;
  error = '';
  success = '';

  readonly roleDisplayedColumns = ['role', 'permissions', 'status', 'actions'];

  constructor(
    private readonly api: AttendanceDataService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.loading = true;
    this.error = '';
    this.api.getRoles().subscribe({
      next: roles => {
        this.roles = roles;
        this.loading = false;
      },
      error: () => this.handleError('Unable to load roles.')
    });
  }

  createRole(): void {
    this.router.navigateByUrl('/dashboard/roles/new');
  }

  editRole(role: Role): void {
    this.router.navigateByUrl(`/dashboard/roles/${role.id}/edit`);
  }

  deleteRole(role: Role): void {
    if (!window.confirm(`Delete role ${role.name}?`)) {
      return;
    }

    this.clearMessages();
    this.api.deleteRole(role.id).subscribe({
      next: () => {
        this.roles = this.roles.filter(existing => existing.id !== role.id);
        this.success = 'Role deleted.';
      },
      error: () => this.handleError('Unable to delete role. Remove users from this role first. Admin cannot be deleted.')
    });
  }

  permissionNames(role: Role): string {
    return role.permissions.length > 0 ? role.permissions.map(permission => permission.name).join(', ') : 'No permissions assigned';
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
