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
