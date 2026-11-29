import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { AuthService } from '../auth.service';
import { AppUser } from '../models';

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  route: string;
}

interface BreadcrumbItem {
  label: string;
  route?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatDividerModule, MatIconModule, MatListModule, MatMenuModule, MatSidenavModule, MatToolbarModule, RouterOutlet],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  isMobile = window.innerWidth <= 900;
  activeSection = 'summary';
  breadcrumbs: BreadcrumbItem[] = [];

  readonly mainMenuItems: MenuItem[] = [
    { id: 'summary', label: 'Dashboard', icon: 'dashboard', route: '/dashboard/summary' },
    { id: 'attendance', label: 'Attendance', icon: 'edit_calendar', route: '/dashboard/attendance' },
    { id: 'attendance-records', label: 'Attendance Records', icon: 'fact_check', route: '/dashboard/attendance-records' },
    { id: 'leave-requests', label: 'Leave Requests', icon: 'event_busy', route: '/dashboard/leave-requests' }
  ];

  readonly adminMenuItems: MenuItem[] = [
    { id: 'employees', label: 'Employees', icon: 'badge', route: '/dashboard/employees' },
    { id: 'users', label: 'Users', icon: 'group', route: '/dashboard/users' },
    { id: 'roles', label: 'Roles', icon: 'admin_panel_settings', route: '/dashboard/roles' },
    { id: 'permissions', label: 'Permissions', icon: 'vpn_key', route: '/dashboard/permissions' }
  ];

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  get currentUser(): AppUser | null {
    return this.auth.user;
  }

  get isAdmin(): boolean {
    return this.auth.isAdmin;
  }

  ngOnInit(): void {
    this.syncRouteState();
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.syncRouteState();
      }
    });
  }

  @HostListener('window:resize')
  onResize(): void {
    this.isMobile = window.innerWidth <= 900;
  }

  navigate(item: MenuItem, sidenav: { close: () => unknown }): void {
    this.activeSection = item.id;
    this.router.navigateByUrl(item.route).then(() => {
      if (this.isMobile) {
        sidenav.close();
      }
    });
  }

  navigateToBreadcrumb(route?: string): void {
    if (route) {
      this.router.navigateByUrl(route);
    }
  }

  logout(): void {
    this.auth.logout();
  }

  private syncRouteState(): void {
    const path = this.router.url.split('?')[0].split('#')[0];
    const activeItem = [...this.mainMenuItems, ...this.adminMenuItems].find(item => path === item.route || path.startsWith(`${item.route}/`));
    this.activeSection = activeItem?.id ?? 'summary';
    this.breadcrumbs = this.buildBreadcrumbs(path, activeItem);
  }

  private buildBreadcrumbs(path: string, activeItem?: MenuItem): BreadcrumbItem[] {
    const breadcrumbs: BreadcrumbItem[] = [{ label: 'Home', route: '/dashboard/summary' }];
    const feature = activeItem ?? this.fallbackMenuItem(path);
    breadcrumbs.push({ label: feature.label, route: feature.route });

    if (path.endsWith('/new')) {
      breadcrumbs.push({ label: 'Create' });
    } else if (path.endsWith('/edit')) {
      breadcrumbs.push({ label: 'Edit' });
    }

    return breadcrumbs;
  }

  private fallbackMenuItem(path: string): MenuItem {
    const segment = path.replace('/dashboard/', '').split('/')[0] || 'summary';
    return {
      id: segment,
      label: segment.split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' '),
      icon: '',
      route: `/dashboard/${segment}`
    };
  }
}
