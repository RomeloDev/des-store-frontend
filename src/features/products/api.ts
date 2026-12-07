import type { Product, ProductInput } from '@/features/products/types';
import { request } from '@/lib/http';

export function getProducts() {
    return request<Product[]>('/products?_sort=name&_order=asc');
}

export function createProduct(input: ProductInput) {
    return request<Product>('/products', {
        method: 'POST',
        body: JSON.stringify(input),
    });
}

export function updateProduct(id: number, changes: Partial<Product>) {
  return request<Product>(`/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  })
}


export function deleteProduct(id: number) {
    return request<void>(`/products/${id}`, { method: 'DELETE' });
}