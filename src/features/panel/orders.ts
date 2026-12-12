import { formatPeso } from '@/lib/utils'

export interface PanelOrder {
  reference: string
  branch_name: string
  status: string
  total_centavos: number
  created_at: string
}

export interface PanelOrdersPage {
  data: PanelOrder[]
  current_page: number
  last_page: number
  from: number | null
  to: number | null
  total: number
}

export function parseOrderPage(value: string | string[] | undefined) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return 1
  const page = Number(value)
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

export function panelOrdersHref(page: number) {
  return page === 1 ? '/panel/orders' : `/panel/orders?page=${page}`
}

export function formatPanelOrderTotal(centavos: number) {
  return formatPeso(centavos / 100)
}

const dateFormatter = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Manila',
})

export function formatPanelOrderDate(value: string) {
  // Laravel's query builder returns an unzoned SQL timestamp in the database's UTC timezone.
  const iso = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
    ? value.replace(' ', 'T') + 'Z'
    : value
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? { label: 'Unavailable', dateTime: undefined }
    : { label: dateFormatter.format(date), dateTime: date.toISOString() }
}

function isPanelOrder(value: unknown): value is PanelOrder {
  if (typeof value !== 'object' || value === null) return false
  const order = value as Partial<PanelOrder>
  return typeof order.reference === 'string' && typeof order.branch_name === 'string'
    && typeof order.status === 'string' && typeof order.created_at === 'string'
    && typeof order.total_centavos === 'number' && Number.isSafeInteger(order.total_centavos)
}

export function isPanelOrdersPage(value: unknown): value is PanelOrdersPage {
  if (typeof value !== 'object' || value === null) return false
  const page = value as Partial<PanelOrdersPage>
  return Array.isArray(page.data) && page.data.every(isPanelOrder)
    && Number.isSafeInteger(page.current_page) && (page.current_page ?? 0) > 0
    && Number.isSafeInteger(page.last_page) && (page.last_page ?? 0) > 0
    && Number.isSafeInteger(page.total) && (page.total ?? -1) >= 0
    && (page.from === null || Number.isSafeInteger(page.from))
    && (page.to === null || Number.isSafeInteger(page.to))
}

