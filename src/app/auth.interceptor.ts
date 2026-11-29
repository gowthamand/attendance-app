import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL } from './attendance-data.service';
import { AuthSession } from './models';

const SESSION_STORAGE_KEY = 'attendance.session';

function storedToken(): string | null {
  try {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!stored) {
      return null;
    }
    const session = JSON.parse(stored) as AuthSession;
    return Date.parse(session.expires_at) > Date.now() ? session.token : null;
  } catch {
    return null;
  }
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const token = storedToken();
  const isApiRequest = !!API_BASE_URL && request.url.startsWith(API_BASE_URL);
  const authorizedRequest = token && isApiRequest
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  if (isApiRequest) {
    console.debug('[API request]', request.method, request.url);
  }

  return next(authorizedRequest).pipe(
    catchError((error: unknown) => {
      const isLoginRequest = request.url === `${API_BASE_URL}/login`;
      if (error instanceof HttpErrorResponse && error.status === 401 && isApiRequest && !isLoginRequest) {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
