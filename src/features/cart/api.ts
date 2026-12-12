export async function cartRequest<T>(path = '', options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/storefront/cart${path}`, {
    ...options,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
  })
  const body = await response.json()
  if (!response.ok) {
    const fieldErrors = Object.values(body.errors ?? {}).flat().join(' ')
    throw new CartRequestError(fieldErrors || body.message || 'Could not update the cart.', response.status)
  }
  return body.data
}
export class CartRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

