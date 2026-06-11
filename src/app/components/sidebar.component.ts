import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { MatRippleModule } from '@angular/material/core';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, TranslatePipe, MatIconModule, MatRippleModule],
  template: `
    <aside class="sidebar-custom d-flex flex-column justify-content-between">
      <div>
        <div class="sidebar-brand px-4 py-4 d-flex align-items-center gap-2">
          <mat-icon class="brand-icon">security</mat-icon>
          <span class="brand-name">HR Core Portal</span>
        </div>

        <ul class="nav flex-column px-2 gap-1 mt-3">
          <li class="nav-item">
            <a class="nav-link-custom d-flex align-items-center gap-3 px-3 py-2.5" 
               routerLink="/employees" 
               routerLinkActive="active" 
               [routerLinkActiveOptions]="{exact: true}"
               matRipple>
              <mat-icon>people</mat-icon>
              <span>{{ 'SIDEBAR.EMPLOYEES' | translate }}</span>
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link-custom d-flex align-items-center gap-3 px-3 py-2.5" 
               routerLink="/leaves" 
               routerLinkActive="active"
               matRipple>
              <mat-icon>event</mat-icon>
              <span>{{ 'SIDEBAR.LEAVES' | translate }}</span>
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link-custom d-flex align-items-center gap-3 px-3 py-2.5" 
               routerLink="/qualifications" 
               routerLinkActive="active"
               matRipple>
              <mat-icon>card_giftcard</mat-icon>
              <span>{{ 'SIDEBAR.QUALIFICATIONS' | translate }}</span>
            </a>
          </li>
        </ul>
      </div>

      <div class="sidebar-footer px-4 py-3 text-center">
        <small class="version-text">v1.0.0 (Angular 21)</small>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar-custom {
      width: 260px;
      height: 100%;
      background-color: var(--bg-sidebar);
      color: #94a3b8;
      border-right: 1px solid var(--border-color);
      transition: width 0.3s;
    }
    .sidebar-brand {
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    }
    .brand-icon {
      color: #818cf8;
      font-size: 24px;
      width: 24px;
      height: 24px;
    }
    .brand-name {
      color: #f8fafc;
      font-weight: 600;
      font-size: 1.1rem;
      letter-spacing: -0.3px;
    }
    .nav-link-custom {
      color: #94a3b8;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 500;
      font-size: 0.95rem;
      transition: all 0.2s ease;
      cursor: pointer;
    }
    .nav-link-custom:hover {
      color: #f8fafc;
      background-color: rgba(255, 255, 255, 0.03);
    }
    .nav-link-custom.active {
      color: #ffffff;
      background: linear-gradient(135deg, #4f46e5, #6366f1);
      box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
    }
    .nav-link-custom mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    .sidebar-footer {
      border-top: 1px solid rgba(255, 255, 255, 0.05);
    }
    .version-text {
      color: #475569;
      font-size: 0.75rem;
    }
    
    /* Support for RTL */
    :host-context([dir="rtl"]) .sidebar-custom {
      border-right: none;
      border-left: 1px solid var(--border-color);
    }
  `]
})
export class SidebarComponent { }
