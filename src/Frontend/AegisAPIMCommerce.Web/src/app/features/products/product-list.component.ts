import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { Product, ProductStatus } from '../../core/models/product.model';
import { ProductApiService } from '../../core/services/product-api.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CurrencyPipe,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  template: `
    <div class="header-row">
      <h1>Products</h1>
      <a mat-flat-button color="primary" routerLink="/products/new">
        <mat-icon>add</mat-icon> Create Product
      </a>
    </div>

    <mat-card class="filter-card">
      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Search name or description</mat-label>
          <input matInput [(ngModel)]="searchTerm" (keyup.enter)="loadProducts()" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="selectedStatus">
            <mat-option value="">All</mat-option>
            <mat-option value="Active">Active</mat-option>
            <mat-option value="Inactive">Inactive</mat-option>
            <mat-option value="Discontinued">Discontinued</mat-option>
          </mat-select>
        </mat-form-field>

        <button mat-stroked-button color="primary" (click)="loadProducts()">
          <mat-icon>search</mat-icon> Filter
        </button>
      </div>
    </mat-card>

    <mat-card>
      <table mat-table [dataSource]="products()" class="full-width">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let p">
            <a [routerLink]="['/products', p.id]">{{ p.name }}</a>
          </td>
        </ng-container>

        <ng-container matColumnDef="price">
          <th mat-header-cell *matHeaderCellDef>Price</th>
          <td mat-cell *matCellDef="let p">{{ p.price | currency }}</td>
        </ng-container>

        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let p">
            <span class="status-badge" [class]="p.status.toLowerCase()">{{ p.status }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let p">
            <a mat-icon-button [routerLink]="['/products', p.id]" aria-label="View product">
              <mat-icon>visibility</mat-icon>
            </a>
            <a mat-icon-button [routerLink]="['/products', p.id, 'edit']" aria-label="Edit product">
              <mat-icon>edit</mat-icon>
            </a>
            <button mat-icon-button color="warn" (click)="deleteProduct(p)" aria-label="Delete product">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>

      @if (products().length === 0) {
        <p class="empty-state">No products found.</p>
      }
    </mat-card>
  `,
  styles: [`
    .filter-card { margin-bottom: 16px; padding: 16px 16px 0; }
    .filters { display: flex; flex-wrap: wrap; gap: 12px; align-items: baseline; }
    .empty-state { padding: 24px; text-align: center; color: #666; }
  `]
})
export class ProductListComponent implements OnInit {
  private readonly productApi = inject(ProductApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly products = signal<Product[]>([]);
  readonly displayedColumns = ['name', 'price', 'status', 'actions'];

  searchTerm = '';
  selectedStatus: ProductStatus | '' = '';

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.productApi.getAll({ search: this.searchTerm, status: this.selectedStatus }).subscribe({
      next: (list) => this.products.set(list)
    });
  }

  deleteProduct(product: Product): void {
    if (!confirm(`Delete "${product.name}"?`)) {
      return;
    }

    this.productApi.delete(product.id).subscribe({
      next: () => {
        this.snackBar.open('Product deleted.', 'OK', { duration: 3000 });
        this.loadProducts();
      }
    });
  }
}
