export type Category = 'Electronics' | 'Accessories' | 'Audio' | 'Office';

export const categories: Category[] = ['Electronics', 'Accessories', 'Audio', 'Office'];

export interface Product {
    id: number;
    name: string;
    price: number;
    stock: number;
    category: Category;
}

export type ProductInput = Omit<Product, 'id'>;

export type CategoryFilter = Category | 'all';

export type StockStatus = 'in-stock' | 'low' | 'out';

export interface InventoryStats {
    totalProducts: number;
    inventoryValue: number;
    lowStockCount: number;
    outOfStockCount: number;
}