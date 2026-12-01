export type ProductStatus = 'Active' | 'Inactive' | 'Discontinued';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  status: ProductStatus;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  status: ProductStatus;
}

export interface UpdateProductRequest {
  name: string;
  description: string;
  price: number;
  status: ProductStatus;
}

export interface ProductFilter {
  search?: string;
  status?: ProductStatus | '';
  minPrice?: number | null;
  maxPrice?: number | null;
}
