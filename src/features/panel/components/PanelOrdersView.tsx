import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import PanelOrderStatus from '@/features/panel/components/PanelOrderStatus'
import { formatPanelOrderDate, formatPanelOrderTotal, panelOrderDetailHref, panelOrdersHref, panelOrdersPageStatus, type PanelOrdersPage } from '@/features/panel/orders'

interface PanelOrdersViewProps {
  page: PanelOrdersPage
}

const pageLink = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 text-sm font-semibold text-[#0033A0] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]'

export default function PanelOrdersView({ page }: PanelOrdersViewProps) {
  const status = panelOrdersPageStatus(page)
  if (!page.data.length) {
    return (
      <p className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">
        {status ? 'No orders match this status.' : 'No orders have been placed yet.'}
      </p>
    )
  }

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white">
      <div role="region" aria-label="Orders table" tabIndex={0}
        className="overflow-x-auto rounded-t-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-slate-50 text-[#64748B]">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-semibold">Reference</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">Branch</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">Status</th>
              <th scope="col" className="px-5 py-3.5 text-right font-semibold">Total</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">Placed at (PHT)</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {page.data.map((order) => {
              const placed = formatPanelOrderDate(order.created_at)
              return (
                <tr key={order.reference}>
                  <th scope="row" className="whitespace-nowrap px-5 py-3.5 font-semibold">
                    <Link href={panelOrderDetailHref(order.reference, page.current_page, status)} prefetch={false}
                      aria-label={`View order ${order.reference}`}
                      className="rounded-sm text-[#0033A0] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
                      {order.reference}
                    </Link>
                  </th>
                  <td className="px-5 py-3.5">{order.branch_name}</td>
                  <td className="px-5 py-3.5">
                    <PanelOrderStatus status={order.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums">{formatPanelOrderTotal(order.total_centavos)}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-[#64748B]">
                    {placed.dateTime ? <time dateTime={placed.dateTime}>{placed.label}</time> : placed.label}
                  </td>
                  <td className="px-5 py-3.5">
                    <Link href={panelOrderDetailHref(order.reference, page.current_page, status)} prefetch={false}
                      aria-label={`View order ${order.reference}`}
                      className="rounded-sm text-[#0033A0] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
                      View
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] px-5 py-4">
        <p className="text-sm text-[#64748B]">Showing {page.from}–{page.to} of {page.total} orders</p>
        {page.last_page > 1 && (
          <nav aria-label="Orders pagination" className="flex flex-wrap items-center gap-2">
            {page.current_page > 1 && (
              <Link href={panelOrdersHref(page.current_page - 1, status)} prefetch={false} rel="prev" className={pageLink}>
                <ChevronLeft aria-hidden="true" className="size-4" /> Previous
              </Link>
            )}
            <span className="px-1 text-sm font-medium tabular-nums text-[#64748B]">
              Page {page.current_page} of {page.last_page}
            </span>
            {page.current_page < page.last_page && (
              <Link href={panelOrdersHref(page.current_page + 1, status)} prefetch={false} rel="next" className={pageLink}>
                Next <ChevronRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  )
}
