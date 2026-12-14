'use client'

import { useRouter } from 'next/navigation'
import { useId, useRef, useState, useTransition, type FormEvent } from 'react'
import { maxInventoryQuantity } from '@/features/panel/inventory'
import { adjustPanelStock } from '@/features/panel/inventory-client'

interface PanelAdjustStockButtonProps {
  id: number
  productName: string
  branchName: string
  quantity: number
}

const secondaryButton = 'min-h-10 rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0] disabled:opacity-60'

export default function PanelAdjustStockButton({ id, productName, branchName, quantity }: PanelAdjustStockButtonProps) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const quantityId = useId()
  const [saving, setSaving] = useState(false)
  const [refreshing, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState(false)
  const busy = saving || refreshing

  function closeAndRefresh() {
    dialog.current?.close()
    startTransition(() => router.refresh())
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || conflict) return
    const value = new FormData(event.currentTarget).get('quantity')
    setSaving(true)
    setError('')
    try {
      const result = await adjustPanelStock(id, quantity, value)
      if (result === 'conflict') {
        setConflict(true)
        setError('Stock changed while you were editing. Reload stock and review the latest count before adjusting it.')
      } else {
        closeAndRefresh()
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save the stock adjustment. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={`Adjust stock for ${productName} at ${branchName}`}
        disabled={busy} onClick={() => {
          setError('')
          setConflict(false)
          dialog.current?.querySelector('form')?.reset()
          dialog.current?.showModal()
        }} className={`${secondaryButton} whitespace-nowrap text-[#0033A0]`}>
        Adjust stock
      </button>
      <dialog ref={dialog} aria-labelledby={titleId} onCancel={(event) => { if (busy) event.preventDefault() }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 text-[#333333] backdrop:bg-slate-950/40">
        <h2 id={titleId} className="text-lg font-bold">Adjust stock</h2>
        <p className="mt-2 wrap-anywhere text-sm text-[#64748B]">{productName} · {branchName}</p>
        <p className="mt-2 text-sm">Current quantity: <span className="font-semibold tabular-nums">{quantity}</span></p>
        <form onSubmit={save} className="mt-5">
          <label htmlFor={quantityId} className="block text-sm font-semibold">New quantity</label>
          <input id={quantityId} name="quantity" type="number" min={0} max={maxInventoryQuantity} step={1} required
            defaultValue={quantity} disabled={busy || conflict}
            className="mt-2 min-h-10 w-full rounded-lg border border-[#E2E8F0] px-3 text-sm focus-visible:outline-2 focus-visible:outline-[#0033A0] disabled:bg-slate-50" />
          {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
          {saving && <p role="status" className="sr-only">Saving stock…</p>}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" disabled={busy} onClick={() => dialog.current?.close()} className={secondaryButton}>Cancel</button>
            {conflict ? (
              <button type="button" onClick={closeAndRefresh} className={secondaryButton}>Reload stock</button>
            ) : (
              <button type="submit" disabled={busy}
                className="min-h-10 rounded-lg bg-[#FF6600] px-4 py-2 text-sm font-bold hover:bg-[#e76006] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0] disabled:opacity-60">
                {saving ? 'Saving…' : 'Save quantity'}
              </button>
            )}
          </div>
        </form>
      </dialog>
    </>
  )
}
