import { postInquiry } from '@/features/storefront/api'
import type { InquiryInput } from '@/features/storefront/types'

export async function POST(request: Request) {
  let payload: InquiryInput
  try {
    payload = (await request.json()) as InquiryInput
  } catch {
    return Response.json({ message: 'The inquiry must be valid JSON.' }, { status: 400 })
  }

  try {
    const upstream = await postInquiry(payload)
    if (upstream.status === 201 || upstream.status === 422) {
      return Response.json(await upstream.json(), { status: upstream.status })
    }
    if (upstream.status === 404) {
      return Response.json(
        { message: 'This vehicle is not available for inquiries right now.' },
        { status: 404 },
      )
    }
    if (upstream.status === 429) {
      const retryAfter = upstream.headers.get('retry-after')
      return Response.json(
        { message: 'Too many inquiry attempts. Wait a minute and try again.' },
        { status: 429, headers: retryAfter ? { 'Retry-After': retryAfter } : undefined },
      )
    }
  } catch (error) {
    const reason = error instanceof SyntaxError ? 'invalid_upstream_json' : 'upstream_request_failed'
    console.error('[storefront] Inquiry submission failed', { reason })
  }

  return Response.json(
    { message: 'Could not send your inquiry. Please try again.' },
    { status: 502 },
  )
}
