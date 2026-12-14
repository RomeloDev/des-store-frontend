import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { connection } from 'next/server'
import { ArrowLeft } from 'lucide-react'
import { Suspense } from 'react'
import PanelCancelOrderButton from '@/features/panel/components/PanelCancelOrderButton'
import PanelFulfillOrderButton from '@/features/panel/components/PanelFulfillOrderButton'
import PanelOrderDetailView from '@/features/panel/components/PanelOrderDetailView'
import { isPanelOrderReference, panelOrderDetailHref, panelOrdersHref, parseOrderPage, parseOrderStatus } from '@/features/panel/orders'
import { readPanelOrderDetail, readPanelSession } from '@/features/panel/server'

export const metadata: Metadata = { title: 'Order details | DES Strong Motors' }

interface OrderDetailPageProps {
  params: Promise<{ reference: string }>
  searchParams: Promise<{ page?: string | string[]; status?: string | string[] }>
}

async function OrderDetailLoader({ params, searchParams }: OrderDetailPageProps) {
  await connection()
  const session = await readPanelSession()
  if (session.status !== 'authenticated') return null
  const [{ reference }, query] = await Promise.all([params, searchParams])
  const page = parseOrderPage(query.page)
  const status = parseOrderStatus(query.status)
  if (!isPanelOrderReference(reference)) notFound()

  const result = session.user.permissions.includes('orders.view')
    ? await readPanelOrderDetail(reference)
    : { status: 'forbidden' as const }
  if (result.status === 'guest') redirect('/login')
  if (result.status === 'not-found') notFound()
  const canUpdateOrder = result.status === 'ok' && result.data.status === 'pending'
    && session.user.permissions.includes('orders.update')

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <Link href={panelOrdersHref(page, status)} prefetch={false}
          className="inline-flex min-h-10 items-center gap-2 rounded-sm text-sm font-semibold text-[#0033A0] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to Orders
        </Link>
        {canUpdateOrder && (
          <div key={reference} className="flex flex-wrap items-start gap-2">
            <PanelCancelOrderButton reference={reference} />
            <PanelFulfillOrderButton reference={reference} />
          </div>
        )}
      </div>
      {result.status === 'ok' ? <PanelOrderDetailView order={result.data} /> : result.status === 'forbidden' ? (
        <p role="alert" className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm">
          Access denied. Your account does not have permission to view orders.
        </p>
      ) : (
        <form action={panelOrderDetailHref(reference, 1)} className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <p role="alert" className="text-sm">Could not load this order. Try again shortly.</p>
          {page > 1 && <input type="hidden" name="page" value={page} />}
          {status && <input type="hidden" name="status" value={status} />}
          <button className="mt-3 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-semibold text-[#0033A0] hover:bg-slate-50">Try again</button>
        </form>
      )}
    </div>
  )
}

export default function OrderDetailPage(props: OrderDetailPageProps) {
  return (
    <Suspense fallback={<p role="status" className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">Loading order details…</p>}>
      <OrderDetailLoader {...props} />
    </Suspense>
  )
}
