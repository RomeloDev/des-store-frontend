export { formatPanelDate as formatPanelUserDate, parsePanelPage as parseUserPage } from '@/features/panel/list'

export interface PanelAccountUser {
  id: number
  name: string
  email: string
  role: string | null
  created_at: string | null
}

export interface PanelUsersPage {
  data: PanelAccountUser[]
  current_page: number
  last_page: number
  from: number | null
  to: number | null
  total: number
  first_page_url?: string
}

export const panelUserRoles = ['admin', 'staff', 'content_creator'] as const
export type PanelUserRoleFilter = (typeof panelUserRoles)[number]

export function parseUserRole(value: unknown) {
  return panelUserRoles.find((role) => role === value)
}

export function formatPanelUserRole(role: string | null) {
  if (!role) return 'No role'
  return role.replaceAll('_', ' ').replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}

function userQuery(page: number, role?: PanelUserRoleFilter) {
  const query = new URLSearchParams()
  if (page > 1) query.set('page', String(page))
  if (role) query.set('role', role)
  return query.size ? `?${query}` : ''
}

export function panelUsersHref(page: number, role?: PanelUserRoleFilter) {
  return `/panel/admin/users${userQuery(page, role)}`
}

export function panelUsersApiPath(page: number, role?: PanelUserRoleFilter) {
  return `/api/v1/panel/users${userQuery(page, role)}`
}

export function panelUsersPageRole(page: PanelUsersPage) {
  if (!page.first_page_url) return
  const query = page.first_page_url.split('?')[1]
  return parseUserRole(new URLSearchParams(query).get('role'))
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function isPanelAccountUser(value: unknown): value is PanelAccountUser {
  if (typeof value !== 'object' || value === null) return false
  const user = value as Partial<PanelAccountUser>
  return isPositiveInteger(user.id) && typeof user.name === 'string' && typeof user.email === 'string'
    && isNullableString(user.role) && isNullableString(user.created_at)
}

export function isPanelUsersPage(value: unknown): value is PanelUsersPage {
  if (typeof value !== 'object' || value === null) return false
  const page = value as Partial<PanelUsersPage>
  return Array.isArray(page.data) && page.data.every(isPanelAccountUser)
    && isPositiveInteger(page.current_page) && isPositiveInteger(page.last_page)
    && typeof page.total === 'number' && Number.isSafeInteger(page.total) && page.total >= 0
    && (page.first_page_url === undefined || typeof page.first_page_url === 'string')
    && (page.from === null || isPositiveInteger(page.from))
    && (page.to === null || isPositiveInteger(page.to))
}
