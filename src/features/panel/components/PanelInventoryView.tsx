import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import PanelAdjustStockButton from '@/features/panel/components/PanelAdjustStockButton'
import { panelInventoryHref, type PanelInventoryPage } from '@/features/panel/inventory'

interface PanelInventoryViewProps {
  page: PanelInventoryPage
  branch?: number
}

const pageLink = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 text-sm font-semibold text-[#0033A0] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]'

export default function PanelInventoryView({ page, branch }: PanelInventoryViewProps) {
  if (!page.data.length) {
    return (
      <p className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">
        {branch ? 'No stock has been recorded for this branch.' : 'No branch stock has been recorded yet.'}
      </p>
    )
  }

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white">
      <div role="region" aria-label="Branch inventory" tabIndex={0}
        className="overflow-x-auto rounded-t-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-slate-50 text-[#64748B]">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-semibold">Product</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">Branch</th>
              <th scope="col" className="whitespace-nowrap px-5 py-3.5 text-right font-semibold">In stock</th>
              <th scope="col" className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {page.data.map((row) => (
              <tr key={row.id}>
                <th scope="row" className="px-5 py-3.5 font-semibold">{row.product_name}</th>
                <td className="px-5 py-3.5">
                  {branch === row.branch_id ? row.branch_name : (
                    <Link href={panelInventoryHref(1, row.branch_id)} prefetch={false}
                      aria-label={`Filter by ${row.branch_name}`}
                      className="rounded-sm font-semibold text-[#0033A0] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
                      {row.branch_name}
                    </Link>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{row.quantity}</td>
                <td className="px-5 py-3.5 text-right">
                  <PanelAdjustStockButton key={row.quantity} id={row.id} productName={row.product_name}
                    branchName={row.branch_name} quantity={row.quantity} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] px-5 py-4">
        <p className="text-sm text-[#64748B]">Showing {page.from}–{page.to} of {page.total} stock records</p>
        {page.last_page > 1 && (
          <nav aria-label="Inventory pagination" className="flex flex-wrap items-center gap-2">
            {page.current_page > 1 && (
              <Link href={panelInventoryHref(page.current_page - 1, branch)} prefetch={false} rel="prev" className={pageLink}>
                <ChevronLeft aria-hidden="true" className="size-4" /> Previous
              </Link>
            )}
            <span className="px-1 text-sm font-medium tabular-nums text-[#64748B]">Page {page.current_page} of {page.last_page}</span>
            {page.current_page < page.last_page && (
              <Link href={panelInventoryHref(page.current_page + 1, branch)} prefetch={false} rel="next" className={pageLink}>
                Next <ChevronRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  )
}
