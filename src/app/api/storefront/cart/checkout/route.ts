import { forwardCartRequest } from '@/features/cart/server'

export function POST(request: Request) {
  return forwardCartRequest(request, '/checkout')
}
