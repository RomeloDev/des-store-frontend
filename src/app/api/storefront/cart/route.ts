import { forwardCartRequest } from '@/features/cart/server'

export function GET(request: Request) {
  return forwardCartRequest(request)
}
