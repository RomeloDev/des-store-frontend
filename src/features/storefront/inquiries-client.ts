import type { InquiryInput } from './types'

export interface InquirySubmissionError {
  status: number
  message: string
  // Laravel returns one message per invalid field.
  errors?: Partial<Record<keyof InquiryInput, string[]>>
}

export async function submitInquiry(input: InquiryInput): Promise<InquirySubmissionError | null> {
  try {
    const response = await fetch('/api/storefront/inquiries', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })

    if (response.status === 201) return null

    const body = (await response.json().catch(() => null)) as {
      message?: string
      errors?: Partial<Record<keyof InquiryInput, string[]>>
    } | null

    return {
      status: response.status,
      message: body?.message ?? 'Could not send your inquiry. Please try again.',
      errors: body?.errors,
    }
  } catch {
    return {
      status: 0,
      message: 'Could not reach the server. Check your connection and try again.',
    }
  }
}
