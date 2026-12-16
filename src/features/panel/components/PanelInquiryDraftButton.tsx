'use client'

import { useId, useRef, useState } from 'react'
import type { PanelInquiryDraft } from '@/features/panel/inquiries'
import { generatePanelInquiryDraft } from '@/features/panel/inquiries-client'

interface PanelInquiryDraftButtonProps {
  id: number
  productName: string
}

export default function PanelInquiryDraftButton({ id, productName }: PanelInquiryDraftButtonProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [draft, setDraft] = useState<PanelInquiryDraft | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function openDraft() {
    dialog.current?.showModal()
    if (draft || pending) return
    setPending(true)
    setError('')
    try {
      setDraft(await generatePanelInquiryDraft(id))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not generate the draft. Try again later.')
    } finally {
      setPending(false)
    }
  }

  const label = draft ? 'View AI Draft' : pending ? 'Generating draft…' : 'Generate AI Draft'

  return (
    <div className="mt-2">
      <button type="button" aria-haspopup="dialog" aria-label={`${label} for inquiry ${id}`}
        onClick={() => void openDraft()}
        className="min-h-9 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#0033A0] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
        {label}
      </button>
      <dialog ref={dialog} aria-labelledby={titleId}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 text-[#333333] backdrop:bg-slate-950/40">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-lg font-bold">AI draft</h2>
            <p className="mt-1 text-sm text-[#64748B]">{productName} · Inquiry #{id}</p>
          </div>
          <button type="button" onClick={() => dialog.current?.close()}
            className="min-h-9 rounded-md px-3 text-sm font-semibold hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#0033A0]">Close</button>
        </div>
        {pending && <p role="status" className="mt-5 text-sm text-[#64748B]">Generating draft…</p>}
        {error && <p role="alert" className="mt-5 text-sm text-red-800">{error}</p>}
        {draft && (
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="font-bold">Summary</dt>
              <dd className="mt-1 wrap-anywhere whitespace-pre-wrap">{draft.summary}</dd>
            </div>
            <div>
              <dt className="font-bold">Reply draft</dt>
              <dd className="mt-1 wrap-anywhere whitespace-pre-wrap rounded-lg bg-[#F5F5F5] p-3">{draft.draft_reply}</dd>
            </div>
            <div>
              <dt className="font-bold">Staff notes</dt>
              <dd className="mt-1">
                {draft.staff_notes.length ? (
                  <ul className="list-disc space-y-1 pl-5">
                    {draft.staff_notes.map((note, index) => <li key={index} className="wrap-anywhere whitespace-pre-wrap">{note}</li>)}
                  </ul>
                ) : <p className="text-[#64748B]">No staff notes.</p>}
              </dd>
            </div>
          </dl>
        )}
      </dialog>
    </div>
  )
}
