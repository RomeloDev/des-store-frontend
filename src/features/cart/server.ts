import { randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { emptyGuestCart, type GuestCart } from '@/features/cart/types'

const cookieName = 'storefront_cart'
const responseHeaders = { 'Cache-Control': 'private, no-store' }

function cartResponse(data: unknown, status = 200) {
  return Response.json(data, { status, headers: responseHeaders })
}

export async function forwardCartRequest(request: Request, path = '') {
  const cookieStore = await cookies()
  const cookie = cookieStore.get(cookieName)?.value
  let token = cookie && /^[a-f0-9]{64}$/.test(cookie) ? cookie : undefined
  const isRead = request.method === 'GET'
  const isAdd = request.method === 'POST' && path === '/items'
  const url = new URL(request.url)
  const protocol = request.headers.get('x-forwarded-proto') === 'https' ? 'https:' : url.protocol
  // Next may use its listening hostname in request.url, even when the browser uses another host.
  const host = request.headers.get('host') ?? url.host

  if (!isRead) {
    const origin = request.headers.get('origin')
    if (origin && origin !== `${protocol}//${host}`) {
      return cartResponse({ message: 'This cart request is not allowed.' }, 403)
    }
  }
  if (!token && isRead) return cartResponse({ data: emptyGuestCart })
  if (!token && !isAdd) return cartResponse({ message: 'This cart is unavailable.' }, 410)

  let body: string | undefined
  if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
    try {
      body = JSON.stringify(await request.json())
    } catch {
      return cartResponse({ message: 'The request must contain valid JSON.' }, 400)
    }
  }

  function newToken() {
    const value = randomBytes(32).toString('hex')
    cookieStore.set(cookieName, value, {
      httpOnly: true,
      sameSite: 'lax',
      secure: protocol === 'https:',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    })
    return value
  }

  try {
    const baseUrl = process.env.STOREFRONT_API_URL
    if (!baseUrl) throw new Error('Storefront API is not configured')

    const send = (cartToken: string) => fetch(`${baseUrl.replace(/\/$/, '')}/cart${path}`, {
      method: request.method,
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Guest-Cart-Token': cartToken,
      },
      body,
    })

    token ??= newToken()
    let upstream = await send(token)
    // Laravel returns 410 before mutating an expired or checked-out cart.
    if (isAdd && upstream.status === 410) {
      await upstream.body?.cancel()
      upstream = await send(newToken())
    }

    if (upstream.ok) {
      if (path === '/checkout') return cartResponse(await upstream.json())
      const { data } = await upstream.json() as { data: GuestCart }
      const origin = new URL(process.env.NEXT_PUBLIC_STOREFRONT_ORIGIN ?? baseUrl).origin
      return cartResponse({
        data: {
          ...data,
          items: data.items.map((item) => ({
            ...item,
            image_path: item.image_path && !/^https?:\/\//i.test(item.image_path)
              ? `${origin}/${item.image_path.replace(/^\/+/, '')}`
              : item.image_path,
          })),
        },
      })
    }
    if ([409, 410, 422].includes(upstream.status)) {
      const result = await upstream.json()
      return cartResponse({ message: result.message, errors: result.errors }, upstream.status)
    }
    if (upstream.status === 404) return cartResponse({ message: 'This product, branch, or cart item is unavailable.' }, 404)
    if (upstream.status === 429) return cartResponse({ message: 'Too many requests. Please try again shortly.' }, 429)
  } catch {
    return cartResponse({ message: 'The cart service is temporarily unavailable.' }, 502)
  }

  return cartResponse({ message: 'The cart service is temporarily unavailable.' }, 502)
}
