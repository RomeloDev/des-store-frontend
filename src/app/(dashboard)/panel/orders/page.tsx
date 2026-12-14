import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import PanelOrderStatusFilter from '@/features/panel/components/PanelOrderStatusFilter'
import PanelOrdersView from '@/features/panel/components/PanelOrdersView'
import { panelOrdersHref, parseOrderPage, parseOrderStatus } from '@/features/panel/orders'
import { readPanelOrders, readPanelSession } from '@/features/panel/server'

export const metadata: Metadata = { title: 'Orders | DES Strong Motors' }

interface PanelOrdersPageProps {
  searchParams: Promise<{ page?: string | string[]; status?: string | string[] }>
}

async function OrdersLoader({ searchParams }: PanelOrdersPageProps) {
  await connection()
  const session = await readPanelSession()
  if (session.status !== 'authenticated') return null
  const query = await searchParams
  const page = parseOrderPage(query.page)
  const status = parseOrderStatus(query.status)
  const result = session.user.permissions.includes('orders.view')
    ? await readPanelOrders(page, status)
    : { status: 'forbidden' as const }

  if (result.status === 'guest') redirect('/login')
  if (result.status === 'forbidden') {
    return <p role="alert" className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm">Access denied. Your account does not have permission to view orders.</p>
  }
  if (result.status !== 'ok') {
    return (
      <>
        <PanelOrderStatusFilter status={status} />
        <form action="/panel/orders" className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <p role="alert" className="text-sm">Could not load orders. Try again shortly.</p>
          {page > 1 && <input type="hidden" name="page" value={page} />}
          {status && <input type="hidden" name="status" value={status} />}
          <button className="mt-3 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-semibold text-[#0033A0] hover:bg-slate-50">Try again</button>
        </form>
      </>
    )
  }
  if (page > result.data.last_page) redirect(panelOrdersHref(result.data.last_page, status))

  return (
    <>
      <PanelOrderStatusFilter status={status} />
      <PanelOrdersView page={result.data} />
    </>
  )
}

export default function OrdersPage({ searchParams }: PanelOrdersPageProps) {
  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#333333]">Orders</h1>
        <p className="mt-2 text-sm text-[#64748B]">Review recent orders across your branches.</p>
      </header>
      <Suspense fallback={<p role="status" className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">Loading orders…</p>}>
        <OrdersLoader searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
