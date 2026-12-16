interface PanelInquiry {
  id: number
  product_name: string
  product_slug: string
  customer_name: string
  customer_email: string | null
  customer_phone: string | null
  message: string | null
  status: string
  created_at: string | null
}

export interface PanelInquiriesPage {
  data: PanelInquiry[]
  current_page: number
  last_page: number
  from: number | null
  to: number | null
  total: number
}

export type InquiryStatusTarget = 'contacted' | 'closed'

export interface PanelInquiryDraft {
  inquiry_id: number
  summary: string
  draft_reply: string
  staff_notes: string[]
}

export function parsePanelInquiryDraft(value: unknown, id: number): PanelInquiryDraft | null {
  if (typeof value !== 'object' || value === null || !('data' in value)) return null
  if (typeof value.data !== 'object' || value.data === null) return null
  const draft = value.data as Partial<PanelInquiryDraft>
  if (draft.inquiry_id !== id || typeof draft.summary !== 'string' || !draft.summary.trim()
    || typeof draft.draft_reply !== 'string' || !draft.draft_reply.trim()
    || !Array.isArray(draft.staff_notes) || !draft.staff_notes.every((note) => typeof note === 'string')) return null

  return { inquiry_id: id, summary: draft.summary, draft_reply: draft.draft_reply, staff_notes: draft.staff_notes }
}

export function inquiryStatusTargets(status: string): InquiryStatusTarget[] {
  if (status === 'new') return ['contacted', 'closed']
  if (status === 'contacted') return ['closed']
  return []
}

export function panelInquiriesHref(page = 1) {
  return page > 1 ? `/panel/inquiries?page=${page}` : '/panel/inquiries'
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function isPanelInquiry(value: unknown): value is PanelInquiry {
  if (typeof value !== 'object' || value === null) return false
  const row = value as Partial<PanelInquiry>
  return isPositiveInteger(row.id) && typeof row.product_name === 'string' && typeof row.product_slug === 'string'
    && typeof row.customer_name === 'string' && typeof row.status === 'string'
    && isNullableString(row.customer_email) && isNullableString(row.customer_phone)
    && isNullableString(row.message) && isNullableString(row.created_at)
}

export function isPanelInquiriesPage(value: unknown): value is PanelInquiriesPage {
  if (typeof value !== 'object' || value === null) return false
  const page = value as Partial<PanelInquiriesPage>
  return Array.isArray(page.data) && page.data.every(isPanelInquiry)
    && isPositiveInteger(page.current_page) && isPositiveInteger(page.last_page)
    && typeof page.total === 'number' && Number.isSafeInteger(page.total) && page.total >= 0
    && (page.from === null || isPositiveInteger(page.from))
    && (page.to === null || isPositiveInteger(page.to))
}
