import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../services/auth.service';
import { LanguageService } from '../services/language.service';
import { ThemeService } from '../services/theme.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslatePipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="login-wrapper d-flex align-items-center justify-content-center">
      <div class="top-controls position-absolute d-flex gap-3">
        <button mat-icon-button (click)="themeService.toggleTheme()">
          <mat-icon>{{ themeService.isDarkMode() ? 'light_mode' : 'dark_mode' }}</mat-icon>
        </button>
        <button mat-stroked-button (click)="languageService.toggleLanguage()" class="lang-btn">
          {{ languageService.currentLang() === 'ar' ? 'English' : 'العربية' }}
        </button>
      </div>

      <mat-card class="login-card glass-panel p-4 px-sm-5 fade-in-up">
        <div class="text-center mb-4">
          <div class="logo-box mb-3 d-inline-flex align-items-center justify-content-center">
            <mat-icon class="logo-icon">shield</mat-icon>
          </div>
          <h2 class="auth-title">{{ 'LOGIN.TITLE' | translate }}</h2>
          <p class="auth-subtitle">{{ 'LOGIN.SUBTITLE' | translate }}</p>
        </div>

        @if (errorMessage()) {
          <div class="alert alert-danger-custom text-center mb-3">
            <mat-icon class="alert-icon">error</mat-icon>
            <span>{{ errorMessage() | translate }}</span>
          </div>
        }

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="d-flex flex-column gap-3">
          <div>
            <label class="form-label-custom-title">{{ 'LOGIN.USERNAME' | translate }}</label>
            <input type="text" 
                   formControlName="username" 
                   class="form-control-custom w-100" 
                   [placeholder]="'LOGIN.USERNAME' | translate">
            @if (loginForm.get('username')?.touched && loginForm.get('username')?.hasError('required')) {
              <div class="error-msg-custom">{{ 'LOGIN.REQUIRED_USERNAME' | translate }}</div>
            }
          </div>

          <div>
            <label class="form-label-custom-title">{{ 'LOGIN.PASSWORD' | translate }}</label>
            <input type="password" 
                   formControlName="password" 
                   class="form-control-custom w-100" 
                   [placeholder]="'LOGIN.PASSWORD' | translate">
            @if (loginForm.get('password')?.touched && loginForm.get('password')?.hasError('required')) {
              <div class="error-msg-custom">{{ 'LOGIN.REQUIRED_PASSWORD' | translate }}</div>
            }
          </div>

          <button mat-flat-button type="submit" 
                  [disabled]="loginForm.invalid || loading()" 
                  class="btn-primary-custom w-100 py-2.5 mt-2">
            @if (loading()) {
              <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            }
            {{ 'LOGIN.SUBMIT' | translate }}
          </button>
        </form>

        <div class="text-center mt-4 text-muted">
          <small class="credential-tip">{{ 'LOGIN.ADMIN_MOCK' | translate }}</small>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      width: 100vw;
      background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.08), transparent 40%),
                  radial-gradient(circle at bottom left, rgba(79, 70, 229, 0.08), transparent 40%),
                  var(--bg-primary);
      transition: background-color 0.3s;
      position: relative;
    }
    .top-controls {
      top: 24px;
      right: 24px;
    }
    :host-context([dir="rtl"]) .top-controls {
      right: auto;
      left: 24px;
    }
    .lang-btn {
      color: var(--text-primary) !important;
      border-color: var(--border-color) !important;
    }
    .login-card {
      width: 100%;
      max-width: 480px;
      border: 1px solid var(--border-color) !important;
    }
    .logo-box {
      width: 60px;
      height: 60px;
      background: linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(99, 102, 241, 0.1));
      border-radius: 14px;
      border: 1px solid rgba(79, 70, 229, 0.15);
    }
    .logo-icon {
      color: var(--accent-color);
      font-size: 28px;
      width: 28px;
      height: 28px;
    }
    .auth-title {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 6px;
    }
    .auth-subtitle {
      font-size: 0.95rem;
      color: var(--text-secondary);
    }
    .form-label-custom-title {
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--text-secondary);
      margin-bottom: 6px;
      display: inline-block;
    }
    .error-msg-custom {
      color: var(--danger-color);
      font-size: 0.8rem;
      margin-top: 4px;
    }
    .alert-danger-custom {
      background-color: rgba(239, 68, 68, 0.08);
      border: 1px solid rgba(239, 68, 68, 0.15);
      color: var(--danger-color);
      border-radius: 8px;
      padding: 10px;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .alert-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .credential-tip {
      font-size: 0.8rem;
      background-color: var(--bg-primary);
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px solid var(--border-color);
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  languageService = inject(LanguageService);
  themeService = inject(ThemeService);

  loading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  onSubmit() {
    if (this.loginForm.invalid) return;

    this.loading.set(true);
    this.errorMessage.set(null);

    const val = this.loginForm.value;
    this.authService.login({
      username: val.username!,
      password: val.password!
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/employees']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set('LOGIN.INVALID_CREDENTIALS');
      }
    });
  }
}
