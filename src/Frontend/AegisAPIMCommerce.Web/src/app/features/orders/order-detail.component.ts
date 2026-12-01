import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Order, OrderStatus } from '../../core/models/order.model';
import { OrderApiService } from '../../core/services/order-api.service';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <div class="header-row">
      <h1>Order Details</h1>
      <a mat-stroked-button routerLink="/orders">Back to Orders</a>
    </div>

    @if (order(); as o) {
      <mat-card class="summary-card">
        <mat-card-header>
          <mat-card-title>{{ o.customerName }} ({{ o.customerEmail }})</mat-card-title>
          <mat-card-subtitle>Order ID: {{ o.id }}</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content class="summary-body">
          <p>
            <strong>Status:</strong>
            <span class="status-badge" [class]="o.status.toLowerCase()">{{ o.status }}</span>
          </p>
          <p><strong>Total Amount:</strong> {{ o.totalAmount | currency }}</p>
          <p><strong>Created (UTC):</strong> {{ o.createdAtUtc | date:'medium' }}</p>

          <div class="status-update">
            <mat-form-field appearance="outline">
              <mat-label>Update Status (Admin)</mat-label>
              <mat-select [(ngModel)]="selectedStatus">
                @for (s of statuses; track s) {
                  <mat-option [value]="s">{{ s }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <button mat-flat-button color="primary" (click)="updateStatus()">Update Status</button>
          </div>
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-header>
          <mat-card-title>Line Items</mat-card-title>
        </mat-card-header>
        <table mat-table [dataSource]="o.items" class="full-width">
          <ng-container matColumnDef="product">
            <th mat-header-cell *matHeaderCellDef>Product</th>
            <td mat-cell *matCellDef="let i">{{ i.productName }}</td>
          </ng-container>
          <ng-container matColumnDef="unitPrice">
            <th mat-header-cell *matHeaderCellDef>Unit Price</th>
            <td mat-cell *matCellDef="let i">{{ i.unitPrice | currency }}</td>
          </ng-container>
          <ng-container matColumnDef="quantity">
            <th mat-header-cell *matHeaderCellDef>Quantity</th>
            <td mat-cell *matCellDef="let i">{{ i.quantity }}</td>
          </ng-container>
          <ng-container matColumnDef="lineTotal">
            <th mat-header-cell *matHeaderCellDef>Line Total</th>
            <td mat-cell *matCellDef="let i">{{ i.lineTotal | currency }}</td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="itemColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: itemColumns;"></tr>
        </table>
      </mat-card>
    }
  `,
  styles: [`
    .summary-card { margin-bottom: 16px; padding: 16px; }
    .summary-body { margin-top: 12px; display: flex; flex-direction: column; gap: 6px; }
    .status-update { display: flex; gap: 12px; align-items: baseline; margin-top: 12px; flex-wrap: wrap; }
  `]
})
export class OrderDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderApi = inject(OrderApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly order = signal<Order | null>(null);
  readonly statuses: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  readonly itemColumns = ['product', 'unitPrice', 'quantity', 'lineTotal'];
  selectedStatus: OrderStatus = 'Pending';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.orderApi.getById(id).subscribe({
        next: (o) => {
          this.order.set(o);
          this.selectedStatus = o.status;
        }
      });
    }
  }

  updateStatus(): void {
    const current = this.order();
    if (!current) {
      return;
    }

    this.orderApi.updateStatus(current.id, { status: this.selectedStatus }).subscribe({
      next: (updated) => {
        this.order.set(updated);
        this.snackBar.open(`Order status updated to ${updated.status}.`, 'OK', { duration: 3000 });
      }
    });
  }
}
