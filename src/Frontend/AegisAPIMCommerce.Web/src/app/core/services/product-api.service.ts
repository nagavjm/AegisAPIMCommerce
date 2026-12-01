import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateProductRequest,
  Product,
  ProductFilter,
  UpdateProductRequest
} from '../models/product.model';
import { GatewaySessionService } from './gateway-session.service';

@Injectable({ providedIn: 'root' })
export class ProductApiService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(GatewaySessionService);

  private get baseUrl(): string {
    return `${this.session.apimBaseUrl()}${environment.productApiPath}`;
  }

  getAll(filter?: ProductFilter): Observable<Product[]> {
    let params = new HttpParams();
    if (filter?.search?.trim()) {
      params = params.set('search', filter.search.trim());
    }
    if (filter?.status) {
      params = params.set('status', filter.status);
    }
    if (filter?.minPrice !== null && filter?.minPrice !== undefined) {
      params = params.set('minPrice', filter.minPrice.toString());
    }
    if (filter?.maxPrice !== null && filter?.maxPrice !== undefined) {
      params = params.set('maxPrice', filter.maxPrice.toString());
    }

    return this.http.get<Product[]>(this.baseUrl, { params });
  }

  getById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  create(request: CreateProductRequest): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, request);
  }

  update(id: string, request: UpdateProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
