import { formatPeso } from '@/lib/utils'

export interface PanelOrder {
  reference: string
  branch_name: string
  status: string
  total_centavos: number
  created_at: string
}

export interface PanelOrderItem {
  name: string
  quantity: number
  unit_price_centavos: number
  subtotal_centavos: number
}

export interface PanelOrderDetail {
  reference: string
  branch_name: string
  status: string
  customer_name: string
  phone: string
  delivery_address: string
  items: PanelOrderItem[]
}

export interface PanelOrdersPage {
  data: PanelOrder[]
  current_page: number
  last_page: number
  from: number | null
  to: number | null
  total: number
  first_page_url?: string
}

export const panelOrderStatuses = ['pending', 'fulfilled', 'canceled'] as const
export type PanelOrderStatusFilter = (typeof panelOrderStatuses)[number]

export function parseOrderStatus(value: unknown) {
  return panelOrderStatuses.find((status) => status === value)
}

export function parseOrderPage(value: string | string[] | undefined) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return 1
  const page = Number(value)
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

function orderQuery(page: number, status?: PanelOrderStatusFilter) {
  const query = new URLSearchParams()
  if (page > 1) query.set('page', String(page))
  if (status) query.set('status', status)
  return query.size ? `?${query}` : ''
}

export function panelOrdersHref(page: number, status?: PanelOrderStatusFilter) {
  return `/panel/orders${orderQuery(page, status)}`
}

export function panelOrderDetailHref(reference: string, page: number, status?: PanelOrderStatusFilter) {
  return `/panel/orders/${encodeURIComponent(reference)}${orderQuery(page, status)}`
}

export function panelOrdersApiPath(page: number, status?: PanelOrderStatusFilter) {
  return `/api/v1${panelOrdersHref(page, status)}`
}

export function panelOrdersPageStatus(page: PanelOrdersPage) {
  if (!page.first_page_url) return
  const query = page.first_page_url.split('?')[1]
  return parseOrderStatus(new URLSearchParams(query).get('status'))
}

export function isPanelOrderReference(reference: string) {
  return /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/i.test(reference)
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
    && (page.first_page_url === undefined || typeof page.first_page_url === 'string')
    && (page.from === null || Number.isSafeInteger(page.from))
    && (page.to === null || Number.isSafeInteger(page.to))
}

function isPanelOrderItem(value: unknown): value is PanelOrderItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Partial<PanelOrderItem>
  return typeof item.name === 'string' && Number.isSafeInteger(item.quantity)
    && Number.isSafeInteger(item.unit_price_centavos) && Number.isSafeInteger(item.subtotal_centavos)
}

export function isPanelOrderDetail(value: unknown): value is PanelOrderDetail {
  if (typeof value !== 'object' || value === null) return false
  const order = value as Partial<PanelOrderDetail>
  return typeof order.reference === 'string' && typeof order.branch_name === 'string'
    && typeof order.status === 'string' && typeof order.customer_name === 'string'
    && typeof order.phone === 'string' && typeof order.delivery_address === 'string'
    && Array.isArray(order.items) && order.items.every(isPanelOrderItem)
}

