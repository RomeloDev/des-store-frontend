export interface GuestCartItem {
  id: number
  product_slug: string
  name: string
  image_path: string | null
  quantity: number
  available_quantity: number
  unit_price_centavos: number
  subtotal_centavos: number
}

export interface GuestCart {
  branch: { name: string; slug: string } | null
  items: GuestCartItem[]
  item_count: number
  subtotal_centavos: number
  coupon: { code: string } | null
  discount_centavos: number
  total_centavos: number
  can_checkout: boolean
  quote: string | null
}

export interface AddCartItem {
  product_slug: string
  branch_slug: string
  quantity: number
}

export interface CheckoutInput {
  customer_name: string
  phone: string
  delivery_address: string
  quote: string
}

export const emptyGuestCart: GuestCart = {
  branch: null,
  items: [],
  item_count: 0,
  subtotal_centavos: 0,
  coupon: null,
  discount_centavos: 0,
  total_centavos: 0,
  can_checkout: false,
  quote: null,
}
