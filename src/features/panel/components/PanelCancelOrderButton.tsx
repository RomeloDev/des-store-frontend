'use client'

import { useRouter } from 'next/navigation'
import { useId, useRef, useState, useTransition } from 'react'
import { cancelPanelOrder } from '@/features/panel/orders-client'

interface PanelCancelOrderButtonProps {
  reference: string
}

export default function PanelCancelOrderButton({ reference }: PanelCancelOrderButtonProps) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const [submitting, setSubmitting] = useState(false)
  const [refreshing, startTransition] = useTransition()
  const [error, setError] = useState('')
  const busy = submitting || refreshing

  async function confirmCancellation() {
    setSubmitting(true)
    setError('')
    try {
      await cancelPanelOrder(reference)
      startTransition(() => router.refresh())
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not cancel the order. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => {
        setError('')
        dialog.current?.showModal()
      }}
        className="min-h-10 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-bold text-red-800 transition-colors hover:border-red-200 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
        Cancel Order
      </button>
      <dialog ref={dialog} aria-labelledby={titleId} aria-describedby={descriptionId}
        onCancel={(event) => { if (busy) event.preventDefault() }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 text-[#333333] backdrop:bg-slate-950/40">
        <h2 id={titleId} className="text-lg font-bold">Cancel this order?</h2>
        <p id={descriptionId} className="mt-2 text-sm text-[#64748B]">
          The ordered items will be returned to the branch’s available stock. This action cannot be undone.
        </p>
        {error && <p role="alert" className="mt-4 text-sm text-red-800">{error}</p>}
        {busy && <p role="status" className="sr-only">Canceling order…</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => dialog.current?.close()} disabled={busy}
            className="min-h-10 rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-bold hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0] disabled:opacity-60">
            Keep Order
          </button>
          <button type="button" onClick={confirmCancellation} disabled={busy}
            className="min-h-10 rounded-lg bg-[#FF6600] px-4 py-2 text-sm font-bold hover:bg-[#e76006] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0] disabled:opacity-60">
            {busy ? 'Canceling…' : 'Confirm Cancellation'}
          </button>
        </div>
      </dialog>
    </>
  )
}
