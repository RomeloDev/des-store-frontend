'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { fulfillPanelOrder } from '@/features/panel/orders-client'

interface PanelFulfillOrderButtonProps {
  reference: string
}

export default function PanelFulfillOrderButton({ reference }: PanelFulfillOrderButtonProps) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [refreshing, startTransition] = useTransition()
  const [error, setError] = useState('')
  const busy = submitting || refreshing

  async function fulfill() {
    setSubmitting(true)
    setError('')
    try {
      await fulfillPanelOrder(reference)
      startTransition(() => router.refresh())
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not fulfill the order. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button type="button" onClick={fulfill} disabled={busy} aria-busy={busy}
        className="min-h-10 rounded-lg bg-[#FF6600] px-4 py-2 text-sm font-bold text-[#f8f8f7] transition-colors hover:bg-[#e76006] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0] disabled:opacity-60">
        {busy ? 'Fulfilling…' : 'Fulfill Order'}
      </button>
      {error && <p role="alert" className="max-w-sm text-sm text-red-800">{error}</p>}
    </div>
  )
}
