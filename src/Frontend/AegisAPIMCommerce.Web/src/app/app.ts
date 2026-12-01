import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GatewaySessionService } from './core/services/gateway-session.service';
import { LoadingService } from './core/services/loading.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule
  ],
  template: `
    <mat-sidenav-container class="app-shell">
      <mat-sidenav #drawer mode="side" opened class="app-sidenav">
        <div class="brand">
          <mat-icon>shield</mat-icon>
          <span>Aegis Commerce</span>
        </div>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active-link">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/products" routerLinkActive="active-link">
            <mat-icon matListItemIcon>inventory_2</mat-icon>
            <span matListItemTitle>Products</span>
          </a>
          <a mat-list-item routerLink="/products/new" routerLinkActive="active-link">
            <mat-icon matListItemIcon>add_box</mat-icon>
            <span matListItemTitle>Create Product</span>
          </a>
          <a mat-list-item routerLink="/orders" routerLinkActive="active-link">
            <mat-icon matListItemIcon>receipt_long</mat-icon>
            <span matListItemTitle>Orders</span>
          </a>
          <a mat-list-item routerLink="/orders/new" routerLinkActive="active-link">
            <mat-icon matListItemIcon>add_shopping_cart</mat-icon>
            <span matListItemTitle>Create Order</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar color="primary" class="app-toolbar">
          <button mat-icon-button (click)="drawer.toggle()" aria-label="Toggle navigation">
            <mat-icon>menu</mat-icon>
          </button>
          <span>AegisAPIMCommerce</span>
          <span class="spacer"></span>
          <span class="gateway-pill">
            APIM: {{ session.isConfigured() ? 'Configured' : 'Setup Needed' }}
          </span>
        </mat-toolbar>

        @if (loading.isLoading()) {
          <mat-progress-bar mode="indeterminate"></mat-progress-bar>
        }

        @if (!session.isConfigured()) {
          <div class="apim-banner">
            <span>Azure APIM Gateway is not configured for this session.</span>
            <a routerLink="/dashboard">Configure APIM URL, Subscription Key &amp; JWT</a>
          </div>
        }

        <main class="page-container">
          <router-outlet></router-outlet>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .app-shell { height: 100vh; }
    .app-sidenav { width: 240px; background: #fff; border-right: 1px solid #e0e0e0; }
    .brand { display: flex; align-items: center; gap: 10px; padding: 18px 16px; font-weight: 600; font-size: 18px; color: #1565c0; border-bottom: 1px solid #eee; }
    .app-toolbar { position: sticky; top: 0; z-index: 10; }
    .spacer { flex: 1 1 auto; }
    .gateway-pill { font-size: 12px; padding: 4px 10px; border-radius: 12px; background: rgba(255,255,255,0.18); }
    .apim-banner { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 16px; background: #fff3e0; color: #e65100; border-bottom: 1px solid #ffe0b2; font-size: 13px; flex-wrap: wrap; }
    .apim-banner a { font-weight: 500; color: #bf360c; }
    .active-link { background: rgba(21, 101, 192, 0.08); color: #1565c0; }
  `]
})
export class App {
  readonly loading = inject(LoadingService);
  readonly session = inject(GatewaySessionService);
}
