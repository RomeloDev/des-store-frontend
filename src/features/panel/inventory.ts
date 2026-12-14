interface PanelInventoryRow {
  id: number
  product_id: number
  product_name: string
  branch_id: number
  branch_name: string
  quantity: number
}

export interface PanelInventoryPage {
  data: PanelInventoryRow[]
  current_page: number
  last_page: number
  from: number | null
  to: number | null
  total: number
}

export const maxInventoryQuantity = 2147483647

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

export function parseInventoryQueryNumber(value: unknown) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return
  const number = Number(value)
  return isPositiveInteger(number) ? number : undefined
}

export function panelInventoryHref(page = 1, branch?: number) {
  const query = new URLSearchParams()
  if (branch !== undefined) query.set('branch_id', String(branch))
  if (page > 1) query.set('page', String(page))
  return `/panel/inventory${query.size ? `?${query}` : ''}`
}

function isInventoryRow(value: unknown): value is PanelInventoryRow {
  if (typeof value !== 'object' || value === null) return false
  const row = value as Partial<PanelInventoryRow>
  return isPositiveInteger(row.id) && isPositiveInteger(row.product_id) && isPositiveInteger(row.branch_id)
    && typeof row.product_name === 'string' && typeof row.branch_name === 'string'
    && typeof row.quantity === 'number' && Number.isSafeInteger(row.quantity) && row.quantity >= 0
}

export function isPanelInventoryPage(value: unknown): value is PanelInventoryPage {
  if (typeof value !== 'object' || value === null) return false
  const page = value as Partial<PanelInventoryPage>
  return Array.isArray(page.data) && page.data.every(isInventoryRow)
    && isPositiveInteger(page.current_page) && isPositiveInteger(page.last_page)
    && typeof page.total === 'number' && Number.isSafeInteger(page.total) && page.total >= 0
    && (page.from === null || isPositiveInteger(page.from))
    && (page.to === null || isPositiveInteger(page.to))
}
