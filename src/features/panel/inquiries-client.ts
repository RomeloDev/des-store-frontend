import { getPanelCsrfToken } from '@/features/panel/auth-client'
import { parsePanelInquiryDraft, type InquiryStatusTarget } from '@/features/panel/inquiries'

export async function generatePanelInquiryDraft(id: number) {
  const response = await fetch(`/api/panel/inquiries/${id}/draft`, {
    method: 'POST',
    headers: { 'x-xsrf-token': await getPanelCsrfToken() },
  })

  if (response.status === 200) {
    const draft = parsePanelInquiryDraft(await response.json(), id)
    if (draft) return draft
  }
  if (response.status === 401 || response.status === 419) throw new Error('Your session expired. Sign in again.')
  if (response.status === 403) throw new Error('You do not have permission to generate this draft.')
  if (response.status === 404 || response.status === 422) throw new Error('This inquiry is no longer eligible. Refresh the inquiries list.')
  if (response.status === 429) throw new Error('Too many draft requests. Try again shortly.')
  throw new Error('Could not generate the draft. Try again later.')
}

export async function updatePanelInquiryStatus(id: number, status: InquiryStatusTarget) {
  const response = await fetch(`/api/panel/inquiries/${id}/status`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', 'x-xsrf-token': await getPanelCsrfToken() },
    body: JSON.stringify({ status }),
  })

  if (response.status === 204) return 'saved'
  if (response.status === 409 || response.status === 404) return 'stale'
  if (response.status === 401 || response.status === 419) throw new Error('Your session expired. Sign in again.')
  if (response.status === 403) throw new Error('You do not have permission to update inquiries.')
  if (response.status === 429) throw new Error('Too many requests. Try again shortly.')
  throw new Error('Could not update the inquiry. Try again.')
}
