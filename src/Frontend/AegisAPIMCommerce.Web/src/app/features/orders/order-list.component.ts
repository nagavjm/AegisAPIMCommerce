import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { Order } from '../../core/models/order.model';
import { OrderApiService } from '../../core/services/order-api.service';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, MatCardModule, MatTableModule, MatButtonModule, MatIconModule],
  template: `
    <div class="header-row">
      <h1>Orders</h1>
      <a mat-flat-button color="primary" routerLink="/orders/new">
        <mat-icon>add_shopping_cart</mat-icon> Create Order
      </a>
    </div>

    <mat-card>
      <table mat-table [dataSource]="orders()" class="full-width">
        <ng-container matColumnDef="customer">
          <th mat-header-cell *matHeaderCellDef>Customer</th>
          <td mat-cell *matCellDef="let o">
            <div><strong>{{ o.customerName }}</strong></div>
            <div class="sub">{{ o.customerEmail }}</div>
          </td>
        </ng-container>

        <ng-container matColumnDef="items">
          <th mat-header-cell *matHeaderCellDef>Items</th>
          <td mat-cell *matCellDef="let o">{{ o.items.length }}</td>
        </ng-container>

        <ng-container matColumnDef="total">
          <th mat-header-cell *matHeaderCellDef>Total</th>
          <td mat-cell *matCellDef="let o">{{ o.totalAmount | currency }}</td>
        </ng-container>

        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let o">
            <span class="status-badge" [class]="o.status.toLowerCase()">{{ o.status }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="created">
          <th mat-header-cell *matHeaderCellDef>Created</th>
          <td mat-cell *matCellDef="let o">{{ o.createdAtUtc | date:'short' }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let o">
            <a mat-icon-button [routerLink]="['/orders', o.id]" aria-label="View order">
              <mat-icon>visibility</mat-icon>
            </a>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>

      @if (orders().length === 0) {
        <p class="empty-state">No orders found.</p>
      }
    </mat-card>
  `,
  styles: [`
    .sub { font-size: 12px; color: #666; }
    .empty-state { padding: 24px; text-align: center; color: #666; }
  `]
})
export class OrderListComponent implements OnInit {
  private readonly orderApi = inject(OrderApiService);

  readonly orders = signal<Order[]>([]);
  readonly displayedColumns = ['customer', 'items', 'total', 'status', 'created', 'actions'];

  ngOnInit(): void {
    this.orderApi.getAll().subscribe({
      next: (list) => this.orders.set(list)
    });
  }
}
