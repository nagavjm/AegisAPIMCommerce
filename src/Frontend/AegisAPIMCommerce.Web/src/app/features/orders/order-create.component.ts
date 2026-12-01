import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Product } from '../../core/models/product.model';
import { OrderApiService } from '../../core/services/order-api.service';
import { ProductApiService } from '../../core/services/product-api.service';

@Component({
  selector: 'app-order-create',
  standalone: true,
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="header-row">
      <h1>Create Order</h1>
      <a mat-stroked-button routerLink="/orders">Back to Orders</a>
    </div>

    <mat-card class="form-card">
      <form [formGroup]="form" (ngSubmit)="submit()" class="order-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Customer Name</mat-label>
          <input matInput formControlName="customerName" />
          @if (form.controls.customerName.hasError('required')) {
            <mat-error>Customer name is required.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Customer Email</mat-label>
          <input matInput type="email" formControlName="customerEmail" />
          @if (form.controls.customerEmail.hasError('email')) {
            <mat-error>Enter a valid email address.</mat-error>
          }
        </mat-form-field>

        <div class="items-header">
          <h3>Order Items</h3>
          <button mat-stroked-button type="button" (click)="addItem()">
            <mat-icon>add</mat-icon> Add Item
          </button>
        </div>

        <div formArrayName="items" class="items-list">
          @for (item of items.controls; track $index) {
            <div [formGroupName]="$index" class="item-row">
              <mat-form-field appearance="outline" class="product-select">
                <mat-label>Product</mat-label>
                <mat-select formControlName="productId">
                  @for (p of activeProducts(); track p.id) {
                    <mat-option [value]="p.id">{{ p.name }} ({{ p.price | currency }})</mat-option>
                  }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" class="qty-field">
                <mat-label>Qty</mat-label>
                <input matInput type="number" formControlName="quantity" min="1" max="1000" />
              </mat-form-field>

              @if (items.length > 1) {
                <button mat-icon-button color="warn" type="button" (click)="removeItem($index)" aria-label="Remove item">
                  <mat-icon>delete</mat-icon>
                </button>
              }
            </div>
          }
        </div>

        <p class="note">
          Note: Authoritative prices and total amount are verified server-side by OrderService via ProductService.
        </p>

        <div class="actions">
          <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
            Place Order
          </button>
          <a mat-button routerLink="/orders">Cancel</a>
        </div>
      </form>
    </mat-card>
  `,
  styles: [`
    .form-card { max-width: 760px; padding: 20px; }
    .order-form { display: flex; flex-direction: column; gap: 8px; }
    .items-header { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; }
    .items-list { display: flex; flex-direction: column; gap: 8px; }
    .item-row { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap; }
    .product-select { flex: 1 1 300px; }
    .qty-field { width: 110px; }
    .note { font-size: 12px; color: #666; }
    .actions { display: flex; gap: 12px; margin-top: 8px; }
  `]
})
export class OrderCreateComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productApi = inject(ProductApiService);
  private readonly orderApi = inject(OrderApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly activeProducts = signal<Product[]>([]);

  readonly form = this.fb.nonNullable.group({
    customerName: ['', [Validators.required, Validators.maxLength(200)]],
    customerEmail: ['', [Validators.required, Validators.email, Validators.maxLength(256)]],
    items: this.fb.array([this.createItemGroup()])
  });

  get items(): FormArray {
    return this.form.controls.items;
  }

  ngOnInit(): void {
    const preselectedId = this.route.snapshot.queryParamMap.get('productId') ?? '';
    if (preselectedId) {
      this.items.at(0).patchValue({ productId: preselectedId });
    }

    this.productApi.getAll({ status: 'Active' }).subscribe({
      next: (list) => this.activeProducts.set(list)
    });
  }

  addItem(): void {
    this.items.push(this.createItemGroup());
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
  }

  submit(): void {
    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    this.orderApi.create({
      customerName: raw.customerName,
      customerEmail: raw.customerEmail,
      items: raw.items.map((i) => ({ productId: i.productId!, quantity: Number(i.quantity) }))
    }).subscribe({
      next: (created) => {
        this.snackBar.open('Order placed successfully!', 'OK', { duration: 3000 });
        this.router.navigate(['/orders', created.id]);
      }
    });
  }

  private createItemGroup() {
    return this.fb.nonNullable.group({
      productId: ['', [Validators.required]],
      quantity: [1, [Validators.required, Validators.min(1), Validators.max(1000)]]
    });
  }
}
