import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import PanelInquiriesView from '@/features/panel/components/PanelInquiriesView'
import PanelInquiryUpdateProvider from '@/features/panel/components/PanelInquiryUpdateProvider'
import { panelInquiriesHref } from '@/features/panel/inquiries'
import { parsePanelPage } from '@/features/panel/list'
import { readPanelInquiries, readPanelSession } from '@/features/panel/server'

export const metadata: Metadata = { title: 'Inquiries | DES Strong Motors' }

interface InquiriesPageProps {
  searchParams: Promise<{ page?: string | string[] }>
}

async function InquiriesLoader({ searchParams }: InquiriesPageProps) {
  await connection()
  const session = await readPanelSession()
  if (session.status !== 'authenticated') return null

  const page = parsePanelPage((await searchParams).page)
  const result = session.user.permissions.includes('inquiries.view')
    ? await readPanelInquiries(page)
    : { status: 'forbidden' as const }

  if (result.status === 'guest') redirect('/login')
  if (result.status === 'forbidden') {
    return <p role="alert" className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm">Access denied. Your account does not have permission to view inquiries.</p>
  }
  if (result.status !== 'ok') {
    return (
      <form action={panelInquiriesHref()} className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm">
        <p role="alert">Could not load inquiries. Try again shortly.</p>
        {page > 1 && <input type="hidden" name="page" value={page} />}
        <button type="submit" className="mt-3 rounded-lg border border-[#E2E8F0] px-3 py-2 font-semibold text-[#0033A0] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">Try again</button>
      </form>
    )
  }

  if (page > result.data.last_page) redirect(panelInquiriesHref(result.data.last_page))
  return (
    <PanelInquiryUpdateProvider allowed={session.user.permissions.includes('inquiries.update')}>
      <PanelInquiriesView page={result.data} />
    </PanelInquiryUpdateProvider>
  )
}

export default function InquiriesPage({ searchParams }: InquiriesPageProps) {
  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#333333]">Inquiries</h1>
        <p className="mt-2 text-sm text-[#64748B]">Review shopper inquiries about motorcycles and Bajaj models.</p>
      </header>
      <Suspense fallback={<p role="status" className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">Loading inquiries…</p>}>
        <InquiriesLoader searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
