import type { Product, ProductInput } from '@/features/products/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_URL}${path}`, {
        cache: 'no-store',
        ...options,
        headers: { 'Content-Type': 'application/json', ...options?.headers },
    });

    if (!response.ok) {
        throw new Error(`Request failed with status: ${response.status}`);
    }

    return response.json() as Promise<T>;
}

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