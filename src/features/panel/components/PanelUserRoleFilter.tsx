'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { formatPanelUserRole, panelUserRoles, panelUsersHref, parseUserRole, type PanelUserRoleFilter as UserRole } from '@/features/panel/users'

interface PanelUserRoleFilterProps {
  role?: UserRole
}

export default function PanelUserRoleFilter({ role }: PanelUserRoleFilterProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <div className="mb-4 flex items-center gap-3">
      <label htmlFor="user-role-filter" className="text-sm font-medium text-[#333333]">Role</label>
      <select
        id="user-role-filter"
        value={role ?? ''}
        disabled={pending}
        onChange={(event) => {
          const href = panelUsersHref(1, parseUserRole(event.target.value))
          startTransition(() => router.push(href))
        }}
        className="min-h-10 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#333333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0] disabled:opacity-60"
      >
        <option value="">All roles</option>
        {panelUserRoles.map((option) => (
          <option key={option} value={option}>{formatPanelUserRole(option)}</option>
        ))}
      </select>
      {pending && <span role="status" className="text-sm text-[#64748B]">Updating users…</span>}
    </div>
  )
}
