import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import PanelInventoryFilter from '@/features/panel/components/PanelInventoryFilter'
import PanelInventoryView from '@/features/panel/components/PanelInventoryView'
import { panelInventoryHref, parseInventoryQueryNumber } from '@/features/panel/inventory'
import { readPanelInventory, readPanelSession } from '@/features/panel/server'

export const metadata: Metadata = { title: 'Inventory | DES Strong Motors' }

interface InventoryPageProps {
  searchParams: Promise<{ page?: string | string[]; branch_id?: string | string[] }>
}

async function InventoryLoader({ searchParams }: InventoryPageProps) {
  await connection()
  const session = await readPanelSession()
  if (session.status !== 'authenticated') return null

  const query = await searchParams
  const branch = parseInventoryQueryNumber(query.branch_id)
  const page = parseInventoryQueryNumber(query.page) ?? 1
  const invalid = query.branch_id !== undefined && query.branch_id !== '' && branch === undefined
  const result = !session.user.permissions.includes('inventory.manage')
    ? { status: 'forbidden' as const }
    : invalid ? { status: 'invalid' as const } : await readPanelInventory(page, branch)

  if (result.status === 'guest') redirect('/login')
  if (result.status === 'forbidden') {
    return <p role="alert" className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm">Access denied. Your account does not have permission to view inventory.</p>
  }
  if (result.status === 'ok' && page > result.data.last_page) {
    redirect(panelInventoryHref(result.data.last_page, branch))
  }

  return (
    <>
      <PanelInventoryFilter key={branch ?? 'all'} branch={branch} invalid={result.status === 'invalid'} />
      {result.status === 'ok' ? <PanelInventoryView page={result.data} branch={branch} /> : result.status !== 'invalid' && (
        <form action={panelInventoryHref()} className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm">
          <p role="alert">Could not load inventory. Try again shortly.</p>
          {branch !== undefined && <input type="hidden" name="branch_id" value={branch} />}
          {page > 1 && <input type="hidden" name="page" value={page} />}
          <button type="submit" className="mt-3 rounded-lg border border-[#E2E8F0] px-3 py-2 font-semibold text-[#0033A0] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
            Try again
          </button>
        </form>
      )}
    </>
  )
}

export default function InventoryPage({ searchParams }: InventoryPageProps) {
  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#333333]">Inventory</h1>
        <p className="mt-2 text-sm text-[#64748B]">View stock across branches. Select a branch in the table to narrow the list.</p>
      </header>
      <Suspense fallback={<p role="status" className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">Loading inventory…</p>}>
        <InventoryLoader searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
