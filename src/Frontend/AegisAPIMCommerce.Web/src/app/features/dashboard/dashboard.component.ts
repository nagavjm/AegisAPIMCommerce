import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { GatewaySessionService } from '../../core/services/gateway-session.service';
import { OrderApiService } from '../../core/services/order-api.service';
import { ProductApiService } from '../../core/services/product-api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule
  ],
  template: `
    <div class="header-row">
      <h1>Dashboard</h1>
      <div class="actions">
        <a mat-stroked-button routerLink="/products/new">
          <mat-icon>add</mat-icon> New Product
        </a>
        <a mat-flat-button color="primary" routerLink="/orders/new">
          <mat-icon>add_shopping_cart</mat-icon> New Order
        </a>
      </div>
    </div>

    <div class="stats-grid">
      <mat-card>
        <mat-card-header>
          <mat-icon mat-card-avatar>inventory_2</mat-icon>
          <mat-card-title>{{ totalProducts() }}</mat-card-title>
          <mat-card-subtitle>Total Products</mat-card-subtitle>
        </mat-card-header>
      </mat-card>

      <mat-card>
        <mat-card-header>
          <mat-icon mat-card-avatar>check_circle</mat-icon>
          <mat-card-title>{{ activeProducts() }}</mat-card-title>
          <mat-card-subtitle>Active Products</mat-card-subtitle>
        </mat-card-header>
      </mat-card>

      <mat-card>
        <mat-card-header>
          <mat-icon mat-card-avatar>receipt_long</mat-icon>
          <mat-card-title>{{ totalOrders() }}</mat-card-title>
          <mat-card-subtitle>Total Orders</mat-card-subtitle>
        </mat-card-header>
      </mat-card>

      <mat-card>
        <mat-card-header>
          <mat-icon mat-card-avatar>payments</mat-icon>
          <mat-card-title>{{ totalRevenue() | currency }}</mat-card-title>
          <mat-card-subtitle>Total Order Value</mat-card-subtitle>
        </mat-card-header>
      </mat-card>
    </div>

    <mat-card class="gateway-card">
      <mat-card-header>
        <mat-card-title>Azure APIM Gateway Session Configuration</mat-card-title>
        <mat-card-subtitle>
          All Angular requests route exclusively through Azure APIM. Credentials are stored only in browser sessionStorage.
        </mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <form [formGroup]="gatewayForm" (ngSubmit)="saveGatewayConfig()" class="gateway-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>APIM Base URL</mat-label>
            <input matInput formControlName="apimBaseUrl" placeholder="https://your-apim.azure-api.net" />
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Ocp-Apim-Subscription-Key</mat-label>
            <input matInput formControlName="subscriptionKey" type="password" placeholder="Paste APIM subscription key" />
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>JWT Bearer Token</mat-label>
            <textarea matInput formControlName="jwtToken" rows="3" placeholder="Paste JWT token (Admin or Customer)"></textarea>
          </mat-form-field>

          <div class="resolved-urls">
            <div><strong>Product Endpoint:</strong> <code>{{ session.fullProductUrl() }}</code></div>
            <div><strong>Order Endpoint:</strong> <code>{{ session.fullOrderUrl() }}</code></div>
          </div>

          <div class="form-actions">
            <button mat-flat-button color="primary" type="submit" [disabled]="gatewayForm.invalid">
              Save &amp; Test APIM Connection
            </button>
            <button mat-button type="button" (click)="clearConfig()">Clear Session</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .actions { display: flex; gap: 10px; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .gateway-card { max-width: 760px; }
    .gateway-form { display: flex; flex-direction: column; gap: 8px; margin-top: 16px; }
    .resolved-urls { font-size: 12px; color: #555; background: #f5f7fa; padding: 10px 12px; border-radius: 6px; margin-bottom: 8px; display: flex; flex-direction: column; gap: 4px; }
    .form-actions { display: flex; gap: 12px; }
  `]
})
export class DashboardComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly session = inject(GatewaySessionService);
  private readonly productApi = inject(ProductApiService);
  private readonly orderApi = inject(OrderApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly totalProducts = signal(0);
  readonly activeProducts = signal(0);
  readonly totalOrders = signal(0);
  readonly totalRevenue = signal(0);

  readonly gatewayForm = this.fb.nonNullable.group({
    apimBaseUrl: [this.session.apimBaseUrl(), [Validators.required]],
    subscriptionKey: [this.session.subscriptionKey()],
    jwtToken: [this.session.jwtToken()]
  });

  ngOnInit(): void {
    if (this.session.isConfigured()) {
      this.loadMetrics();
    }
  }

  saveGatewayConfig(): void {
    const val = this.gatewayForm.getRawValue();
    this.session.updateSettings(val.apimBaseUrl, val.subscriptionKey, val.jwtToken);
    this.snackBar.open('APIM gateway session updated.', 'OK', { duration: 3000 });
    if (this.session.isConfigured()) {
      this.loadMetrics();
    }
  }

  clearConfig(): void {
    this.session.clear();
    this.gatewayForm.patchValue({
      apimBaseUrl: this.session.apimBaseUrl(),
      subscriptionKey: '',
      jwtToken: ''
    });
    this.totalProducts.set(0);
    this.activeProducts.set(0);
    this.totalOrders.set(0);
    this.totalRevenue.set(0);
  }

  private loadMetrics(): void {
    this.productApi.getAll().subscribe({
      next: (products) => {
        this.totalProducts.set(products.length);
        this.activeProducts.set(products.filter((p) => p.status === 'Active').length);
      }
    });

    this.orderApi.getAll().subscribe({
      next: (orders) => {
        this.totalOrders.set(orders.length);
        this.totalRevenue.set(orders.reduce((sum, o) => sum + o.totalAmount, 0));
      }
    });
  }
}
