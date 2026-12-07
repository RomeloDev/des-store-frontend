import type { CategoryFilter, InventoryStats, Product, ProductInput, StockStatus } from '@/features/products/types';

export const LOW_STOCK_LIMIT = 5;

export function formatPrice(amount: number): string {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(amount);
}

export function getStockStatus(product: Product): StockStatus {
    if (product.stock === 0) return 'out';
    if (product.stock <= LOW_STOCK_LIMIT) return 'low';
    return 'in-stock';
}

export function filterProducts(
    products: Product[],
    category: CategoryFilter,
    search: string,
): Product[] {
    const term = search.trim().toLowerCase();

    return products.filter((product) => {
        const matchesCategory = category === 'all' || product.category === category;
        const matchesSearch = product.name.toLowerCase().includes(term);
        return matchesCategory && matchesSearch;
    });
}

export function adjustStock(product: Product, change: number): number {
    return Math.max(0, product.stock + change);
}

export function getStats(products: Product[]): InventoryStats {
    return {
        totalProducts: products.length,
        inventoryValue: products.reduce((sum, product) => sum + product.price * product.stock, 0),
        lowStockCount: products.filter((product) => getStockStatus(product) === 'low').length,
        outOfStockCount: products.filter((product) => getStockStatus(product) === 'out').length,
    }
}

export function validateProduct(
    input: ProductInput,
    products: Product[],
    editingId?: Product['id'],
): string | null {
    if (!input.name.trim()) return 'Product name is required';
    if (input.price <= 0 || !Number.isFinite(input.price)) return 'Price cannot be negative';
    if (input.stock < 0 || !Number.isInteger(input.stock)) return 'Stock cannot be negative and must be a whole number';
    if (products.some((p) => p.name.toLowerCase() === input.name.trim().toLowerCase() && p.id !== editingId)) {
        return 'Product name must be unique';
    }
    return null;
}