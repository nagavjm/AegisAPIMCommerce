import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductStatus } from '../../core/models/product.model';
import { ProductApiService } from '../../core/services/product-api.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <div class="header-row">
      <h1>{{ isEditMode() ? 'Edit Product' : 'Create Product' }}</h1>
      <a mat-stroked-button routerLink="/products">Back to Products</a>
    </div>

    <mat-card class="form-card">
      <form [formGroup]="form" (ngSubmit)="submit()" class="product-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Product Name</mat-label>
          <input matInput formControlName="name" />
          @if (form.controls.name.hasError('required')) {
            <mat-error>Name is required.</mat-error>
          }
          @if (form.controls.name.hasError('maxlength')) {
            <mat-error>Name must not exceed 200 characters.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="3"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Price</mat-label>
          <input matInput type="number" step="0.01" formControlName="price" />
          @if (form.controls.price.hasError('min')) {
            <mat-error>Price must be zero or positive.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Status</mat-label>
          <mat-select formControlName="status">
            <mat-option value="Active">Active</mat-option>
            <mat-option value="Inactive">Inactive</mat-option>
            <mat-option value="Discontinued">Discontinued</mat-option>
          </mat-select>
        </mat-form-field>

        <div class="actions">
          <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
            {{ isEditMode() ? 'Update Product' : 'Create Product' }}
          </button>
          <a mat-button routerLink="/products">Cancel</a>
        </div>
      </form>
    </mat-card>
  `,
  styles: [`
    .form-card { max-width: 640px; padding: 20px; }
    .product-form { display: flex; flex-direction: column; gap: 8px; }
    .actions { display: flex; gap: 12px; margin-top: 8px; }
  `]
})
export class ProductFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productApi = inject(ProductApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly isEditMode = signal(false);
  private productId: string | null = null;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.maxLength(1000)]],
    price: [0, [Validators.required, Validators.min(0)]],
    status: ['Active' as ProductStatus, [Validators.required]]
  });

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    if (this.productId) {
      this.isEditMode.set(true);
      this.productApi.getById(this.productId).subscribe({
        next: (p) => this.form.patchValue({
          name: p.name,
          description: p.description,
          price: p.price,
          status: p.status
        })
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      return;
    }

    const payload = this.form.getRawValue();
    if (this.isEditMode() && this.productId) {
      this.productApi.update(this.productId, payload).subscribe({
        next: (updated) => {
          this.snackBar.open('Product updated.', 'OK', { duration: 3000 });
          this.router.navigate(['/products', updated.id]);
        }
      });
    } else {
      this.productApi.create(payload).subscribe({
        next: (created) => {
          this.snackBar.open('Product created.', 'OK', { duration: 3000 });
          this.router.navigate(['/products', created.id]);
        }
      });
    }
  }
}
