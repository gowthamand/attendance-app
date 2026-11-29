import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AttendanceDataService } from '../attendance-data.service';
import { Permission, RolePayload } from '../models';

@Component({
  selector: 'app-role-form',
  templateUrl: './role-form.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class RoleFormComponent implements OnInit {
  permissions: Permission[] = [];
  loading = false;
  error = '';
  success = '';
  editingRoleId: number | null = null;

  roleForm: RolePayload = {
    name: '',
    description: '',
    active: true,
    permission_ids: []
  };

  constructor(
    private readonly api: AttendanceDataService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.editingRoleId = id ? Number(id) : null;
    this.loadPermissions();
  }

  loadPermissions(): void {
    this.loading = true;
    this.api.getPermissions().subscribe({
      next: permissions => {
        this.permissions = permissions;
        if (this.editingRoleId) {
          this.loadRole(this.editingRoleId);
        } else {
          this.loading = false;
        }
      },
      error: () => this.handleError('Unable to load permissions.')
    });
  }

  loadRole(roleId: number): void {
    this.api.getRole(roleId).subscribe({
      next: role => {
        this.roleForm = {
          name: role.name,
          description: role.description || '',
          active: role.active,
          permission_ids: [...role.permission_ids]
        };
        this.loading = false;
      },
      error: () => this.handleError('Unable to load role.')
    });
  }

  saveRole(): void {
    this.clearMessages();
    const request = this.editingRoleId
      ? this.api.updateRole(this.editingRoleId, this.roleForm)
      : this.api.createRole(this.roleForm);

    request.subscribe({
      next: () => {
        this.router.navigateByUrl('/dashboard/roles');
      },
      error: () => this.handleError('Unable to save role. Role name must be unique, and Admin cannot be renamed or deactivated.')
    });
  }

  cancel(): void {
    this.router.navigateByUrl('/dashboard/roles');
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
