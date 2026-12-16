import { cache } from 'react'
import { headers } from 'next/headers'
import { isPanelInquiriesPage, panelInquiriesHref, parsePanelInquiryDraft, type PanelInquiriesPage } from '@/features/panel/inquiries'
import { isPanelInventoryPage, panelInventoryHref, parseInventoryQueryNumber, type PanelInventoryPage } from '@/features/panel/inventory'
import { isPanelOrderDetail, isPanelOrderReference, isPanelOrdersPage, panelOrdersApiPath, type PanelOrderDetail, type PanelOrdersPage, type PanelOrderStatusFilter } from '@/features/panel/orders'
import { isPanelUsersPage, panelUsersApiPath, type PanelUserRoleFilter, type PanelUsersPage } from '@/features/panel/users'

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

async function sendToLaravel(path: string, headers: Headers, method = 'GET', body?: string, timeoutMs = 10000) {
  const origin = panelOrigin()
  headers.set('accept', 'application/json')
  headers.set('origin', origin)
  return fetch(origin + path, {
    method, headers, body, cache: 'no-store', redirect: 'manual',
    signal: AbortSignal.timeout(timeoutMs),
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

type PanelResourceResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'guest' | 'forbidden' | 'not-found' | 'invalid' | 'unavailable' }

async function readPanelResource<T>(path: string, parse: (body: unknown) => T | null): Promise<PanelResourceResult<T>> {
  const cookie = (await headers()).get('cookie')
  if (!cookie) return { status: 'guest' }

  try {
    const response = await sendToLaravel(path, new Headers({ cookie }))
    if (response.status === 401) return { status: 'guest' }
    if (response.status === 403) return { status: 'forbidden' }
    if (response.status === 404) return { status: 'not-found' }
    if (response.status === 422) return { status: 'invalid' }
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
  return readPanelResource<PanelOrdersPage>(
    panelOrdersApiPath(page, status),
    (body) => isPanelOrdersPage(body) ? body : null,
  )
}

export function readPanelOrderDetail(reference: string) {
  return readPanelResource<PanelOrderDetail>(`/api/v1/panel/orders/${encodeURIComponent(reference)}`, (body) => {
    const detail = typeof body === 'object' && body !== null && 'data' in body ? body.data : null
    return isPanelOrderDetail(detail) ? detail : null
  })
}

export function readPanelInventory(page: number, branch?: number) {
  return readPanelResource<PanelInventoryPage>(
    `/api/v1${panelInventoryHref(page, branch)}`,
    (body) => isPanelInventoryPage(body) ? body : null,
  )
}

export function readPanelInquiries(page: number) {
  return readPanelResource<PanelInquiriesPage>(
    `/api/v1${panelInquiriesHref(page)}`,
    (body) => isPanelInquiriesPage(body) ? body : null,
  )
}

export function readPanelUsers(page: number, role?: PanelUserRoleFilter) {
  return readPanelResource<PanelUsersPage>(
    panelUsersApiPath(page, role),
    (body) => isPanelUsersPage(body) ? body : null,
  )
}

const actions = {
  'csrf-cookie': '/sanctum/csrf-cookie',
  login: '/api/v1/panel/login',
  logout: '/api/v1/panel/logout',
} as const

const privateHeaders = { 'cache-control': 'private, no-store' }

function hasSamePanelOrigin(request: Request) {
  const url = new URL(request.url)
  const protocol = request.headers.get('x-forwarded-proto') === 'https' ? 'https:' : url.protocol
  const host = request.headers.get('host') ?? url.host
  return request.headers.get('origin') === `${protocol}//${host}`
}

function panelMutationHeaders(request: Request) {
  const forwarded = new Headers()
  for (const name of ['cookie', 'x-xsrf-token', 'content-type']) {
    const value = request.headers.get(name)
    if (value) forwarded.set(name, value)
  }
  return forwarded
}

function panelMutationResponseHeaders(upstream: Response) {
  const responseHeaders = new Headers(privateHeaders)
  for (const cookie of upstream.headers.getSetCookie()) {
    // Scope Laravel's cookies to the host serving the panel.
    responseHeaders.append('set-cookie', cookie.replace(/;\s*Domain=[^;]+/i, ''))
  }
  const retryAfter = upstream.headers.get('retry-after')
  if (retryAfter) responseHeaders.set('retry-after', retryAfter)
  return responseHeaders
}

export async function forwardPanelAuth(request: Request, action: keyof typeof actions) {
  if (action !== 'csrf-cookie' && !hasSamePanelOrigin(request)) {
    return Response.json({ message: 'This request is not allowed.' }, { status: 403, headers: privateHeaders })
  }

  try {
    const body = action === 'login' ? await request.text() : undefined
    const upstream = await sendToLaravel(actions[action], panelMutationHeaders(request), request.method, body)
    if ([204, 401, 419, 422, 429].includes(upstream.status)) {
      return new Response(null, { status: upstream.status, headers: panelMutationResponseHeaders(upstream) })
    }
  } catch {
    // Avoid exposing Laravel responses to the browser.
  }
  return Response.json({ message: 'The panel sign-in service is unavailable.' }, { status: 502, headers: privateHeaders })
}

export function forwardPanelFulfillment(request: Request, reference: string) {
  return forwardPanelOrderStatus(request, reference, 'fulfilled')
}

export function forwardPanelCancellation(request: Request, reference: string) {
  return forwardPanelOrderStatus(request, reference, 'canceled')
}

function forwardPanelOrderStatus(request: Request, reference: string, status: 'fulfilled' | 'canceled') {
  if (!hasSamePanelOrigin(request)) return new Response(null, { status: 403, headers: privateHeaders })
  if (!isPanelOrderReference(reference)) return new Response(null, { status: 404, headers: privateHeaders })

  return forwardPanelPatch(request, `/api/v1/panel/orders/${encodeURIComponent(reference)}/status`, JSON.stringify({ status }))
}

export function forwardPanelInventoryAdjustment(request: Request, inventory: string) {
  if (!hasSamePanelOrigin(request)) return new Response(null, { status: 403, headers: privateHeaders })
  const id = parseInventoryQueryNumber(inventory)
  if (id === undefined) return new Response(null, { status: 404, headers: privateHeaders })

  return forwardPanelPatch(request, `/api/v1/panel/inventory/${id}`)
}

export function forwardPanelInquiryStatus(request: Request, inquiry: string) {
  if (!hasSamePanelOrigin(request)) return new Response(null, { status: 403, headers: privateHeaders })
  if (!/^[1-9]\d*$/.test(inquiry) || !Number.isSafeInteger(Number(inquiry))) {
    return new Response(null, { status: 404, headers: privateHeaders })
  }

  return forwardPanelPatch(request, `/api/v1/panel/inquiries/${inquiry}/status`)
}

export async function forwardPanelInquiryDraft(request: Request, inquiry: string) {
  if (!hasSamePanelOrigin(request)) return new Response(null, { status: 403, headers: privateHeaders })
  const id = Number(inquiry)
  if (!/^[1-9]\d*$/.test(inquiry) || !Number.isSafeInteger(id)) {
    return new Response(null, { status: 404, headers: privateHeaders })
  }

  try {
    // Laravel allows its n8n request to take up to 30 seconds.
    const upstream = await sendToLaravel(`/api/v1/panel/inquiries/${id}/draft`, panelMutationHeaders(request), 'POST', undefined, 40000)
    const headers = panelMutationResponseHeaders(upstream)
    if (upstream.status === 200) {
      const draft = parsePanelInquiryDraft(await upstream.json(), id)
      if (draft) return Response.json({ data: draft }, { headers })
    }
    if ([401, 403, 404, 419, 422, 429, 502].includes(upstream.status)) {
      return new Response(null, { status: upstream.status, headers })
    }
  } catch {
    // Give the panel a generic error when Laravel is unavailable.
  }
  return new Response(null, { status: 502, headers: privateHeaders })
}

async function forwardPanelPatch(request: Request, path: string, body?: string) {
  try {
    const forwarded = panelMutationHeaders(request)
    forwarded.set('content-type', 'application/json')
    const upstream = await sendToLaravel(path, forwarded, 'PATCH', body ?? await request.text())
    if ([200, 204, 401, 403, 404, 409, 419, 422, 429].includes(upstream.status)) {
      return new Response(null, {
        status: upstream.status === 200 ? 204 : upstream.status,
        headers: panelMutationResponseHeaders(upstream),
      })
    }
  } catch {
    // Return a generic failure to the panel.
  }
  return new Response(null, { status: 502, headers: privateHeaders })
}
