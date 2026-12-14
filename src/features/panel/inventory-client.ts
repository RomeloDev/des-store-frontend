import { getPanelCsrfToken } from '@/features/panel/auth-client'
import { maxInventoryQuantity } from '@/features/panel/inventory'

export async function adjustPanelStock(id: number, expectedQuantity: number, value: FormDataEntryValue | null) {
  if (typeof value !== 'string' || !/^\d+$/.test(value) || Number(value) > maxInventoryQuantity) {
    throw new Error('Enter a whole quantity from 0 to 2,147,483,647.')
  }
  const quantity = Number(value)
  if (quantity === expectedQuantity) throw new Error('Enter a quantity different from the current stock.')

  const response = await fetch(`/api/panel/inventory/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', 'x-xsrf-token': await getPanelCsrfToken() },
    body: JSON.stringify({ expected_quantity: expectedQuantity, quantity }),
  })

  if (response.status === 204) return 'saved'
  if (response.status === 409) return 'conflict'
  if (response.status === 401 || response.status === 419) throw new Error('Your session expired. Sign in again.')
  if (response.status === 403) throw new Error('You do not have permission to adjust stock.')
  if (response.status === 404) throw new Error('This stock record no longer exists. Reload the inventory.')
  if (response.status === 422) throw new Error('The adjustment was rejected. Check the quantity and try again.')
  if (response.status === 429) throw new Error('Too many requests. Try again shortly.')
  throw new Error('Could not save the stock adjustment. Try again.')
}
