import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import PanelInquiryDraftButton from '@/features/panel/components/PanelInquiryDraftButton'
import PanelInquiryStatusActions from '@/features/panel/components/PanelInquiryStatusActions'
import { panelInquiriesHref, type PanelInquiriesPage } from '@/features/panel/inquiries'
import { formatPanelDate } from '@/features/panel/list'

interface PanelInquiriesViewProps {
  page: PanelInquiriesPage
}

const pageLink = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 text-sm font-semibold text-[#0033A0] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]'

export default function PanelInquiriesView({ page }: PanelInquiriesViewProps) {
  if (!page.data.length) {
    return (
      <p className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">No inquiries have been submitted yet.</p>
    )
  }

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white">
      <div role="region" aria-label="Inquiries table" tabIndex={0}
        className="overflow-x-auto rounded-t-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-slate-50 text-[#64748B]">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-semibold">Vehicle</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">Shopper</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">Status</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">Message</th>
              <th scope="col" className="whitespace-nowrap px-5 py-3.5 font-semibold">Received (PHT)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {page.data.map((inquiry) => {
              const received = formatPanelDate(inquiry.created_at)
              return (
                <tr key={inquiry.id} className="align-top">
                  <th scope="row" className="px-5 py-3.5 font-semibold">{inquiry.product_name}</th>
                  <td className="max-w-64 wrap-anywhere px-5 py-3.5">
                    <p className="font-semibold">{inquiry.customer_name}</p>
                    <div className="mt-1 space-y-1 text-xs text-[#64748B]">
                      {inquiry.customer_email && <p>{inquiry.customer_email}</p>}
                      {inquiry.customer_phone && <p>{inquiry.customer_phone}</p>}
                      {!inquiry.customer_email && !inquiry.customer_phone && <p>No contact details</p>}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${inquiry.status === 'new' ? 'bg-[#FFD700]/20 text-amber-900' : 'bg-slate-100 text-slate-700'}`}>
                      {inquiry.status}
                    </span>
                    <PanelInquiryStatusActions key={inquiry.status} id={inquiry.id} status={inquiry.status} />
                  </td>
                  <td className="w-64 max-w-64 px-5 py-3.5">
                    {inquiry.message ? (
                      <details>
                        <summary className="cursor-pointer rounded-sm font-semibold text-[#0033A0] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">View message</summary>
                        <p className="mt-2 wrap-anywhere whitespace-pre-wrap text-[#333333]">{inquiry.message}</p>
                      </details>
                    ) : <span className="text-[#64748B]">No message</span>}
                    {inquiry.status === 'new' && inquiry.message?.trim() && (
                      <PanelInquiryDraftButton id={inquiry.id} productName={inquiry.product_name} />
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-[#64748B]">
                    {received.dateTime ? <time dateTime={received.dateTime}>{received.label}</time> : received.label}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] px-5 py-4">
        <p className="text-sm text-[#64748B]">Showing {page.from}–{page.to} of {page.total} inquiries</p>
        {page.last_page > 1 && (
          <nav aria-label="Inquiries pagination" className="flex flex-wrap items-center gap-2">
            {page.current_page > 1 && (
              <Link href={panelInquiriesHref(page.current_page - 1)} prefetch={false} rel="prev" className={pageLink}>
                <ChevronLeft aria-hidden="true" className="size-4" /> Previous
              </Link>
            )}
            <span className="px-1 text-sm font-medium tabular-nums text-[#64748B]">Page {page.current_page} of {page.last_page}</span>
            {page.current_page < page.last_page && (
              <Link href={panelInquiriesHref(page.current_page + 1)} prefetch={false} rel="next" className={pageLink}>
                Next <ChevronRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  )
}
