import { forwardCartRequest } from '@/features/cart/server'

interface Context {
  params: Promise<{ item: string }>
}

async function changeItem(request: Request, { params }: Context) {
  const { item } = await params
  if (!/^\d+$/.test(item)) return Response.json({ message: 'Cart item unavailable.' }, { status: 404 })
  return forwardCartRequest(request, `/items/${item}`)
}

export const PATCH = changeItem
export const DELETE = changeItem
