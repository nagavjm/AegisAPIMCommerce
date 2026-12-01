import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '../../core/models/product.model';
import { ProductApiService } from '../../core/services/product-api.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="header-row">
      <h1>Product Details</h1>
      <a mat-stroked-button routerLink="/products">Back to Products</a>
    </div>

    @if (product(); as p) {
      <mat-card class="detail-card">
        <mat-card-header>
          <mat-card-title>{{ p.name }}</mat-card-title>
          <mat-card-subtitle>ID: {{ p.id }}</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content class="details">
          <p><strong>Description:</strong> {{ p.description || '—' }}</p>
          <p><strong>Price:</strong> {{ p.price | currency }}</p>
          <p>
            <strong>Status:</strong>
            <span class="status-badge" [class]="p.status.toLowerCase()">{{ p.status }}</span>
          </p>
          <p><strong>Created (UTC):</strong> {{ p.createdAtUtc | date:'medium' }}</p>
          <p><strong>Updated (UTC):</strong> {{ p.updatedAtUtc | date:'medium' }}</p>
        </mat-card-content>
        <mat-card-actions>
          <a mat-flat-button color="primary" [routerLink]="['/products', p.id, 'edit']">
            <mat-icon>edit</mat-icon> Edit
          </a>
          <a mat-stroked-button routerLink="/orders/new" [queryParams]="{ productId: p.id }">
            <mat-icon>add_shopping_cart</mat-icon> Order This Product
          </a>
        </mat-card-actions>
      </mat-card>
    }
  `,
  styles: [`
    .detail-card { max-width: 680px; padding: 16px; }
    .details { margin-top: 16px; display: flex; flex-direction: column; gap: 6px; }
  `]
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productApi = inject(ProductApiService);

  readonly product = signal<Product | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.productApi.getById(id).subscribe({
        next: (p) => this.product.set(p)
      });
    }
  }
}
