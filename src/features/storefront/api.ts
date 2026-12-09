import type { CategoryLink, ProductCard } from './types';

type CategoryDetail = CategoryLink & { children: CategoryLink[] };

async function getCategoryData<T>(path: string): Promise<T> {
    const baseUrl = process.env.STOREFRONT_API_URL;
    if (!baseUrl) throw new Error('STOREFRONT_API_URL environment variable is not defined');

    const response = await fetch(`${baseUrl}${path}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Could not load storefront data: ${path}`);

    const body: { data: T } = await response.json();
    return body.data;
}

export function getTopLevelCategories(): Promise<CategoryLink[]> {
    return getCategoryData('/categories');
}

export function getCategory(slug: string): Promise<CategoryDetail> {
    return getCategoryData(`/categories/${encodeURIComponent(slug)}`);
}

export function getProductsByCategory(slug: string): Promise<ProductCard[]> {
    return getCategoryData(`/categories/${encodeURIComponent(slug)}/products`);
}
