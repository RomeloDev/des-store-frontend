export interface CategoryLink {
    name: string;
    slug: string;
}

export interface ProductCard {
    brand: { name: string };
    products: {
        id: number;
        name: string;
        slug: string;
        price: { amount: string };
    };
}
