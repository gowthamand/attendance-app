import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AttendanceDataService } from '../attendance-data.service';
import { PermissionPayload } from '../models';

@Component({
  selector: 'app-permission-form',
  templateUrl: './permission-form.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class PermissionFormComponent implements OnInit {
  loading = false;
  error = '';
  success = '';
  editingPermissionId: number | null = null;

  permissionForm: PermissionPayload = {
    name: '',
    resource: '',
    action: '',
    description: ''
  };

  constructor(
    private readonly api: AttendanceDataService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.editingPermissionId = id ? Number(id) : null;
    if (this.editingPermissionId) {
      this.loadPermission(this.editingPermissionId);
    }
  }

  loadPermission(permissionId: number): void {
    this.loading = true;
    this.api.getPermission(permissionId).subscribe({
      next: permission => {
        this.permissionForm = {
          name: permission.name,
          resource: permission.resource,
          action: permission.action,
          description: permission.description || ''
        };
        this.loading = false;
      },
      error: () => this.handleError('Unable to load permission.')
    });
  }

  savePermission(): void {
    this.clearMessages();
    const request = this.editingPermissionId
      ? this.api.updatePermission(this.editingPermissionId, this.permissionForm)
      : this.api.createPermission(this.permissionForm);

    request.subscribe({
      next: () => {
        this.router.navigateByUrl('/dashboard/permissions');
      },
      error: () => this.handleError('Unable to save permission. Permission name and resource/action pair must be unique.')
    });
  }

  cancel(): void {
    this.router.navigateByUrl('/dashboard/permissions');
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
