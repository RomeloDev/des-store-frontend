'use client'

import { useRouter } from 'next/navigation'
import { useContext, useState, useTransition } from 'react'
import { PanelInquiryUpdateContext } from '@/features/panel/components/PanelInquiryUpdateProvider'
import { inquiryStatusTargets, type InquiryStatusTarget } from '@/features/panel/inquiries'
import { updatePanelInquiryStatus } from '@/features/panel/inquiries-client'

interface PanelInquiryStatusActionsProps {
  id: number
  status: string
}

const actionLabels = { contacted: 'Mark contacted', closed: 'Close inquiry' }
const actionClass = 'min-h-8 rounded-md border border-[#E2E8F0] px-2.5 py-1 text-xs font-semibold text-[#0033A0] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0] disabled:opacity-60'

export default function PanelInquiryStatusActions({ id, status }: PanelInquiryStatusActionsProps) {
  const router = useRouter()
  const allowed = useContext(PanelInquiryUpdateContext)
  const [saving, setSaving] = useState(false)
  const [refreshing, startTransition] = useTransition()
  const [stale, setStale] = useState(false)
  const [error, setError] = useState('')
  const busy = saving || refreshing
  const targets = inquiryStatusTargets(status)

  if (!allowed || !targets.length) return null

  async function update(target: InquiryStatusTarget) {
    if (busy || stale) return
    setSaving(true)
    setError('')
    try {
      const result = await updatePanelInquiryStatus(id, target)
      if (result === 'stale') {
        setStale(true)
      } else {
        startTransition(() => router.refresh())
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not update the inquiry. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-2 max-w-48 space-y-2">
      {stale ? (
        <>
          <p role="alert" className="text-xs text-[#64748B]">This inquiry has changed. Reload to see its current status.</p>
          <button type="button" disabled={busy} className={actionClass}
            onClick={() => startTransition(() => router.refresh())}>
            Reload inquiry
          </button>
        </>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {targets.map((target) => (
            <button key={target} type="button" disabled={busy} className={actionClass}
              aria-label={`${actionLabels[target]} for inquiry ${id}`} onClick={() => void update(target)}>
              {actionLabels[target]}
            </button>
          ))}
        </div>
      )}
      {busy && <p role="status" className="sr-only">{saving ? 'Updating inquiry…' : 'Reloading inquiry…'}</p>}
      {error && <p role="alert" className="text-xs text-red-800">{error}</p>}
    </div>
  )
}
