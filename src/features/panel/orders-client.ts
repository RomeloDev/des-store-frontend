import { getPanelCsrfToken } from '@/features/panel/auth-client'

export async function fulfillPanelOrder(reference: string) {
  const response = await fetch(`/api/panel/orders/${encodeURIComponent(reference)}/fulfill`, {
    method: 'POST',
    headers: { 'x-xsrf-token': await getPanelCsrfToken() },
  })

  if (response.status === 204) return
  if (response.status === 401 || response.status === 419) throw new Error('Your session expired. Sign in again.')
  if (response.status === 403) throw new Error('You do not have permission to fulfill this order.')
  if (response.status === 404) throw new Error('This order could not be found.')
  if (response.status === 409) throw new Error('This order is no longer pending. Refresh the page to see its current status.')
  if (response.status === 429) throw new Error('Too many requests. Try again shortly.')
  throw new Error('Could not fulfill the order. Try again.')
}
