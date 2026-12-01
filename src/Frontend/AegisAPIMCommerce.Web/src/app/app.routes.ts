import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent)
  },
  {
    path: 'products',
    loadComponent: () => import('./features/products/product-list.component').then((m) => m.ProductListComponent)
  },
  {
    path: 'products/new',
    loadComponent: () => import('./features/products/product-form.component').then((m) => m.ProductFormComponent)
  },
  {
    path: 'products/:id/edit',
    loadComponent: () => import('./features/products/product-form.component').then((m) => m.ProductFormComponent)
  },
  {
    path: 'products/:id',
    loadComponent: () => import('./features/products/product-detail.component').then((m) => m.ProductDetailComponent)
  },
  {
    path: 'orders',
    loadComponent: () => import('./features/orders/order-list.component').then((m) => m.OrderListComponent)
  },
  {
    path: 'orders/new',
    loadComponent: () => import('./features/orders/order-create.component').then((m) => m.OrderCreateComponent)
  },
  {
    path: 'orders/:id',
    loadComponent: () => import('./features/orders/order-detail.component').then((m) => m.OrderDetailComponent)
  },
  { path: '**', redirectTo: 'dashboard' }
];
