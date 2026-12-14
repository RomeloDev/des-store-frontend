export interface CategoryLink {
  name: string
  slug: string
  icon: string | null;
}

export interface CategoryTreeNode extends CategoryLink {
  href: string
  children: CategoryTreeNode[]
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export type ProductKind = 'appliance' | 'e_bike' | 'motorcycle' | 'bajaj'

export interface ProductPrice {
  amount: string
  compare_at_amount?: string | null
  on_sale?: boolean
  currency?: string
}

export interface ProductImage {
  path: string
  alt_text: string | null
}

export interface ProductCard {
  brand: {
    id?: number
    name: string
    slug?: string
  }
  products: {
    id: number
    name: string
    slug: string
    price: ProductPrice
  }
  image?: ProductImage | null
}

export interface SpecificationRow {
  label: string
  value: string
}

export interface SpecificationSection {
  title: string
  rows: SpecificationRow[]
}

export interface BranchInventoryItem {
  branch: {
    name: string
    slug: string
  }
  quantity: number
  availability: 'in_stock' | 'out_of_stock'
}

export interface ProductDetail {
  slug: string
  name: string
  sku: string
  kind: ProductKind
  short_description: string | null
  description: string | null
  specifications: SpecificationSection[]
  price: ProductPrice
  brand: {
    name: string
    slug: string
  }
  category: {
    name: string
    slug: string
  }
  images: ProductImage[]
  branch_inventory: BranchInventoryItem[]
}

export interface ProductAction {
  type: 'checkout' | 'sold-out' | 'inquiry'
  label: string
}

export interface HomepageSlide {
  id: number;
  title: string;
  image_url: string;
  alt_text: string | null;
  link_url: string;
}

export interface HomepageSlideGroups {
  wide: HomepageSlide[];
  square: HomepageSlide[];
}

export interface FeaturedProductSection {
  category: {
    name: string;
    slug: string;
  }

  products: ProductCard[];
}

export interface ProductReview {
  id: number;
  product_id: number;
  rating: number;
  content: string;
  reviewer_name: string | null;
  created_at: string | null;
}

export interface InquiryInput {
  product_slug: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  message: string | null;
}

export interface InquiryResponse {
  data: {
    id: number;
  };
}