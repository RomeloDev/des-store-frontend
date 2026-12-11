import { postProductReview } from '@/features/storefront/api'

interface RouteContext {
  params: Promise<{ slug: string }>
}

export async function POST(request: Request, context: RouteContext) {
  const { slug } = await context.params

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ message: 'The review must be valid JSON.' }, { status: 400 })
  }

  try {
    const upstream = await postProductReview(slug, payload)
    if (upstream.status === 201 || upstream.status === 422) {
      return Response.json(await upstream.json(), { status: upstream.status })
    }
    if (upstream.status === 404) {
      return Response.json({ message: 'This product is unavailable.' }, { status: 404 })
    }
    if (upstream.status === 429) {
      const retryAfter = upstream.headers.get('retry-after')
      return Response.json(
        { message: 'Too many review attempts. Wait a minute and try again.' },
        { status: 429, headers: retryAfter ? { 'Retry-After': retryAfter } : undefined },
      )
    }
  } catch (error) {
    const reason = error instanceof SyntaxError ? 'invalid_upstream_json' : 'upstream_request_failed'
    console.error('[storefront] Review submission failed', { reason })
  }

  return Response.json({ message: 'Could not submit the review. Please try again.' }, { status: 502 })
}
