import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AttendanceDataService } from '../attendance-data.service';
import { Permission } from '../models';

@Component({
  selector: 'app-permissions',
  templateUrl: './permissions.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class PermissionsComponent implements OnInit {
  permissions: Permission[] = [];
  loading = false;
  error = '';
  success = '';

  readonly permissionDisplayedColumns = ['name', 'resource', 'action', 'description', 'actions'];

  constructor(
    private readonly api: AttendanceDataService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadPermissions();
  }

  loadPermissions(): void {
    this.loading = true;
    this.error = '';
    this.api.getPermissions().subscribe({
      next: permissions => {
        this.permissions = permissions;
        this.loading = false;
      },
      error: () => this.handleError('Unable to load permissions.')
    });
  }

  createPermission(): void {
    this.router.navigateByUrl('/dashboard/permissions/new');
  }

  editPermission(permission: Permission): void {
    this.router.navigateByUrl(`/dashboard/permissions/${permission.id}/edit`);
  }

  deletePermission(permission: Permission): void {
    if (!window.confirm(`Delete permission ${permission.name}?`)) {
      return;
    }

    this.clearMessages();
    this.api.deletePermission(permission.id).subscribe({
      next: () => {
        this.permissions = this.permissions.filter(existing => existing.id !== permission.id);
        this.success = 'Permission deleted.';
      },
      error: () => this.handleError('Unable to delete permission.')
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
