'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { panelOrderStatuses, panelOrdersHref, parseOrderStatus, type PanelOrderStatusFilter as OrderStatus } from '@/features/panel/orders'

interface PanelOrderStatusFilterProps {
  status?: OrderStatus
}

export default function PanelOrderStatusFilter({ status }: PanelOrderStatusFilterProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <div className="mb-4 flex items-center gap-3">
      <label htmlFor="order-status-filter" className="text-sm font-medium text-[#333333]">Status</label>
      <select id="order-status-filter" value={status ?? ''} disabled={pending}
        onChange={(event) => {
          const href = panelOrdersHref(1, parseOrderStatus(event.target.value))
          startTransition(() => router.push(href))
        }}
        className="min-h-10 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#333333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0] disabled:opacity-60">
        <option value="">All statuses</option>
        {panelOrderStatuses.map((option) => (
          <option key={option} value={option}>{option[0].toUpperCase() + option.slice(1)}</option>
        ))}
      </select>
      {pending && <span role="status" className="text-sm text-[#64748B]">Updating orders…</span>}
    </div>
  )
}
