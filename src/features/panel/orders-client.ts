import { getPanelCsrfToken } from '@/features/panel/auth-client'

export function fulfillPanelOrder(reference: string) {
  return updatePanelOrder(reference, 'fulfill')
}

export function cancelPanelOrder(reference: string) {
  return updatePanelOrder(reference, 'cancel')
}

async function updatePanelOrder(reference: string, action: 'fulfill' | 'cancel') {
  const response = await fetch(`/api/panel/orders/${encodeURIComponent(reference)}/${action}`, {
    method: 'POST',
    headers: { 'x-xsrf-token': await getPanelCsrfToken() },
  })

  if (response.status === 204) return
  if (response.status === 401 || response.status === 419) throw new Error('Your session expired. Sign in again.')
  if (response.status === 403) throw new Error(`You do not have permission to ${action} this order.`)
  if (response.status === 404) throw new Error('This order could not be found.')
  if (response.status === 409) {
    throw new Error(action === 'cancel'
      ? 'Cancellation could not be completed. Refresh the order and check the branch inventory before trying again.'
      : 'This order is no longer pending. Refresh the page to see its current status.')
  }
  if (response.status === 429) throw new Error('Too many requests. Try again shortly.')
  throw new Error(`Could not ${action} the order. Try again.`)
}
