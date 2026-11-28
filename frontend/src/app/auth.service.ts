import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_BASE_URL } from './attendance-api.service';
import { AppUser, AuthSession, LoginPayload } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'attendance.session';
  private session: AuthSession | null = null;
  private expiryTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly http: HttpClient, private readonly router: Router) {
    this.setSession(this.readStoredSession());
  }

  get user(): AppUser | null {
    return this.isAuthenticated() ? this.session!.user : null;
  }

  get token(): string | null {
    return this.isAuthenticated() ? this.session!.token : null;
  }

  get isAdmin(): boolean {
    return this.user?.role?.name === 'Admin';
  }

  isAuthenticated(): boolean {
    return !!this.session && Date.parse(this.session.expires_at) > Date.now();
  }

  login(credentials: LoginPayload): Observable<AuthSession> {
    return this.http.post<AuthSession>(`${API_BASE_URL}/login`, credentials).pipe(
      tap(session => {
        localStorage.setItem(this.storageKey, JSON.stringify(session));
        this.setSession(session);
      })
    );
  }

  logout(): void {
    const token = this.token;
    if (token) {
      this.http.delete(`${API_BASE_URL}/session`).subscribe({ error: () => undefined });
    }
    localStorage.removeItem(this.storageKey);
    this.setSession(null);
    this.router.navigate(['/login']);
  }

  private setSession(session: AuthSession | null): void {
    if (this.expiryTimer) {
      clearTimeout(this.expiryTimer);
      this.expiryTimer = null;
    }

    this.session = session;
    if (!session) {
      return;
    }

    if (!this.isAuthenticated()) {
      localStorage.removeItem(this.storageKey);
      this.session = null;
      return;
    }

    this.expiryTimer = setTimeout(() => this.logout(), Date.parse(session.expires_at) - Date.now());
  }

  private readStoredSession(): AuthSession | null {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? (JSON.parse(stored) as AuthSession) : null;
    } catch {
      return null;
    }
  }
}
