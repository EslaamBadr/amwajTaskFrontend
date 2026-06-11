import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './navbar.component';
import { SidebarComponent } from './sidebar.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, SidebarComponent],
  template: `
    <div class="layout-container d-flex">
      <app-sidebar class="no-print d-none d-md-block"></app-sidebar>

      <div class="main-panel d-flex flex-column flex-grow-1">
        <app-navbar class="no-print"></app-navbar>
        <main class="content-wrapper flex-grow-1 p-4 overflow-auto">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .layout-container {
      height: 100vh;
      width: 100vw;
      overflow: hidden;
    }
    .main-panel {
      height: 100vh;
      overflow: hidden;
    }
    .content-wrapper {
      background-color: var(--bg-primary);
      transition: background-color 0.3s;
    }

    @media print {
      .layout-container, .main-panel {
        height: auto !important;
        overflow: visible !important;
      }
      .content-wrapper {
        padding: 0 !important;
        background-color: white !important;
      }
    }
  `]
})
export class LayoutComponent { }
