import { forwardCartRequest } from '@/features/cart/server'

function coupon(request: Request) {
  return forwardCartRequest(request, '/coupon')
}

export const PUT = coupon
export const DELETE = coupon
