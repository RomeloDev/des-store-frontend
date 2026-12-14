import { cache } from 'react'
import { headers } from 'next/headers'
import { isPanelOrderDetail, isPanelOrdersPage, panelOrdersApiPath, type PanelOrderDetail, type PanelOrdersPage, type PanelOrderStatusFilter } from '@/features/panel/orders'

export interface PanelUser {
  name: string
  email: string
  role: string
  permissions: string[]
}

function panelOrigin() {
  const url = process.env.PANEL_API_ORIGIN ?? process.env.STOREFRONT_API_URL
  if (!url) throw new Error('Missing Laravel API origin')
  return new URL(url).origin
}

async function sendToLaravel(path: string, headers: Headers, method = 'GET', body?: string) {
  const origin = panelOrigin()
  headers.set('accept', 'application/json')
  headers.set('origin', origin)
  return fetch(origin + path, {
    method, headers, body, cache: 'no-store', redirect: 'manual',
    signal: AbortSignal.timeout(10000),
  })
}

type PanelSession =
  | { status: 'authenticated'; user: PanelUser }
  | { status: 'guest' | 'forbidden' | 'unavailable' }

function isPanelUser(data: unknown): data is PanelUser {
  if (typeof data !== 'object' || !data) return false
  const user = data as Partial<PanelUser>
  return typeof user.name === 'string' && typeof user.email === 'string'
    && typeof user.role === 'string' && Array.isArray(user.permissions)
    && user.permissions.every((permission) => typeof permission === 'string')
}

export const readPanelSession = cache(async (): Promise<PanelSession> => {
  const cookie = (await headers()).get('cookie')
  if (!cookie) return { status: 'guest' }

  try {
    const response = await sendToLaravel('/api/v1/panel/me', new Headers({ cookie }))
    if (response.status === 401) return { status: 'guest' }
    if (response.status === 403) return { status: 'forbidden' }
    if (response.ok) {
      const { data } = await response.json()
      if (isPanelUser(data)) return { status: 'authenticated', user: data }
    }
  } catch {
    // The panel can render its unavailable state without exposing upstream errors.
  }
  return { status: 'unavailable' }
})

type PanelOrderResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'guest' | 'forbidden' | 'not-found' | 'unavailable' }

async function readPanelOrderResource<T>(path: string, parse: (body: unknown) => T | null): Promise<PanelOrderResult<T>> {
  const cookie = (await headers()).get('cookie')
  if (!cookie) return { status: 'guest' }

  try {
    const response = await sendToLaravel(path, new Headers({ cookie }))
    if (response.status === 401) return { status: 'guest' }
    if (response.status === 403) return { status: 'forbidden' }
    if (response.status === 404) return { status: 'not-found' }
    if (response.ok) {
      const data = parse(await response.json())
      if (data !== null) return { status: 'ok', data }
    }
  } catch {
    // Show a retry state without exposing the upstream response.
  }
  return { status: 'unavailable' }
}

export function readPanelOrders(page: number, status?: PanelOrderStatusFilter) {
  return readPanelOrderResource<PanelOrdersPage>(
    panelOrdersApiPath(page, status),
    (body) => isPanelOrdersPage(body) ? body : null,
  )
}

export function readPanelOrderDetail(reference: string) {
  return readPanelOrderResource<PanelOrderDetail>(`/api/v1/panel/orders/${encodeURIComponent(reference)}`, (body) => {
    const detail = typeof body === 'object' && body !== null && 'data' in body ? body.data : null
    return isPanelOrderDetail(detail) ? detail : null
  })
}

const actions = {
  'csrf-cookie': '/sanctum/csrf-cookie',
  login: '/api/v1/panel/login',
  logout: '/api/v1/panel/logout',
} as const

const privateHeaders = { 'cache-control': 'private, no-store' }

export async function forwardPanelAuth(request: Request, action: keyof typeof actions) {
  const url = new URL(request.url)
  const protocol = request.headers.get('x-forwarded-proto') === 'https' ? 'https:' : url.protocol
  const host = request.headers.get('host') ?? url.host
  if (action !== 'csrf-cookie' && request.headers.get('origin') !== `${protocol}//${host}`) {
    return Response.json({ message: 'This request is not allowed.' }, { status: 403, headers: privateHeaders })
  }

  try {
    const upstreamHeaders = new Headers()
    for (const name of ['cookie', 'x-xsrf-token', 'content-type']) {
      const value = request.headers.get(name)
      if (value) upstreamHeaders.set(name, value)
    }
    const body = action === 'login' ? await request.text() : undefined
    const upstream = await sendToLaravel(actions[action], upstreamHeaders, request.method, body)
    const responseHeaders = new Headers(privateHeaders)
    for (const cookie of upstream.headers.getSetCookie()) {
      // Scope Laravel's cookies to the host serving the panel.
      responseHeaders.append('set-cookie', cookie.replace(/;\s*Domain=[^;]+/i, ''))
    }
    if ([204, 401, 419, 422, 429].includes(upstream.status)) {
      const retryAfter = upstream.headers.get('retry-after')
      if (retryAfter) responseHeaders.set('retry-after', retryAfter)
      return new Response(null, { status: upstream.status, headers: responseHeaders })
    }
  } catch {
    // Avoid exposing Laravel responses to the browser.
  }
  return Response.json({ message: 'The panel sign-in service is unavailable.' }, { status: 502, headers: privateHeaders })
}
