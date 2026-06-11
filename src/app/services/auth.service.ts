import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private router = inject(Router);

  isAuthenticated = signal<boolean>(!!localStorage.getItem('token'));
  currentUser = signal<string | null>(localStorage.getItem('username'));

  login(credentials: { username: string; password: string }): Observable<any> {
    if (credentials.username.trim().toLowerCase() === 'admin' && credentials.password.trim().toLowerCase() === 'admin') {
      const response = {
        token: 'static_mock_jwt_token_for_admin_session',
        username: credentials.username
      };
      localStorage.setItem('token', response.token);
      localStorage.setItem('username', response.username);
      this.isAuthenticated.set(true);
      this.currentUser.set(response.username);
      return of(response);
    } else {
      return throwError(() => ({
        status: 401,
        error: { message: 'INVALID_CREDENTIALS' }
      }));
    }
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }
}
