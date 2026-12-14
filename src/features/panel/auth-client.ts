export async function getPanelCsrfToken() {
  const csrf = await fetch('/api/panel/csrf-cookie', { cache: 'no-store' })
  const token = document.cookie.split('; ').find((cookie) => cookie.startsWith('XSRF-TOKEN='))?.slice(11)
  if (!csrf.ok || !token) throw new Error('Could not verify your session. Try again.')
  return decodeURIComponent(token)
}

export async function submitPanelAuth(action: 'login' | 'logout', credentials?: { email: string; password: string }) {
  const response = await fetch(`/api/panel/${action}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-xsrf-token': await getPanelCsrfToken() },
    body: credentials ? JSON.stringify(credentials) : undefined,
  })
  if (response.ok || (action === 'logout' && response.status === 401)) return
  if (response.status === 422) throw new Error('Unable to sign in with those credentials.')
  if (response.status === 429) throw new Error('Too many attempts. Wait a minute and try again.')
  if (response.status === 419) throw new Error('Your session expired. Try again.')
  throw new Error(action === 'login' ? 'Could not sign in. Try again.' : 'Could not sign out. Try again.')
}
