import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LanguageService } from '../services/language.service';
import { ThemeService } from '../services/theme.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, TranslatePipe, MatButtonModule, MatIconModule],
  template: `
    <nav class="navbar-custom d-flex align-items-center justify-content-between px-4">
      <div class="d-flex align-items-center gap-2">
        <mat-icon class="text-indigo">widgets</mat-icon>
        <span class="system-title font-weight-bold">{{ 'SYSTEM_NAME' | translate }}</span>
      </div>

      <div class="d-flex align-items-center gap-3">
        <!-- Theme Toggle -->
        <button mat-icon-button (click)="themeService.toggleTheme()" class="theme-toggle-btn">
          <mat-icon>{{ themeService.isDarkMode() ? 'light_mode' : 'dark_mode' }}</mat-icon>
        </button>

        <!-- Language Switcher -->
        <button mat-flat-button (click)="languageService.toggleLanguage()" class="lang-btn">
          <mat-icon>language</mat-icon>
          {{ languageService.currentLang() === 'ar' ? 'English' : 'العربية' }}
        </button>

        <!-- User Info & Logout -->
        @if (authService.isAuthenticated()) {
          <div class="user-badge d-flex align-items-center gap-2 px-3 py-1">
            <mat-icon class="user-icon">account_circle</mat-icon>
            <span class="user-name">{{ 'NAVBAR.WELCOME' | translate }}{{ authService.currentUser() }}</span>
          </div>
          <button mat-stroked-button (click)="authService.logout()" class="logout-btn">
            <mat-icon class="mr-1">logout</mat-icon>
            {{ 'NAVBAR.LOGOUT' | translate }}
          </button>
        }
      </div>
    </nav>
  `,
  styles: [`
    .navbar-custom {
      height: 70px;
      background-color: var(--bg-secondary);
      border-bottom: 1px solid var(--border-color);
      box-shadow: var(--shadow-sm);
      transition: background-color 0.3s;
      position: sticky;
      top: 0;
      z-index: 1000;
    }
    .system-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: -0.5px;
    }
    .text-indigo {
      color: var(--accent-color);
    }
    .lang-btn {
      background-color: var(--bg-primary) !important;
      color: var(--text-primary) !important;
      border: 1px solid var(--border-color) !important;
      font-family: inherit;
      border-radius: 8px !important;
      font-weight: 500;
    }
    .theme-toggle-btn {
      color: var(--text-secondary) !important;
    }
    .user-badge {
      background-color: var(--bg-primary);
      border-radius: 20px;
      border: 1px solid var(--border-color);
      font-size: 0.9rem;
      color: var(--text-secondary);
    }
    .user-icon {
      color: var(--accent-color);
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    .user-name {
      font-weight: 500;
    }
    .logout-btn {
      color: var(--danger-color) !important;
      border-color: rgba(239, 68, 68, 0.2) !important;
      border-radius: 8px !important;
      font-weight: 500;
    }
    .logout-btn:hover {
      background-color: rgba(239, 68, 68, 0.05) !important;
    }
  `]
})
export class NavbarComponent {
  languageService = inject(LanguageService);
  themeService = inject(ThemeService);
  authService = inject(AuthService);
}
