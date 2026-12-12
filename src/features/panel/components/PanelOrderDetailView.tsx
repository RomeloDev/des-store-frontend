import PanelOrderStatus from '@/features/panel/components/PanelOrderStatus'
import { formatPanelOrderTotal, type PanelOrderDetail } from '@/features/panel/orders'

interface PanelOrderDetailViewProps {
  order: PanelOrderDetail
}

export default function PanelOrderDetailView({ order }: PanelOrderDetailViewProps) {
  return (
    <>
      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-[#333333]">Order details</h1>
          <PanelOrderStatus status={order.status} />
        </div>
        <p className="mt-2 wrap-anywhere text-sm font-semibold text-[#64748B]">{order.reference}</p>
      </header>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <section aria-labelledby="order-items" className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white">
          <h2 id="order-items" className="px-5 py-4 text-base font-bold">Items</h2>
          {order.items.length ? (
            <div role="region" aria-labelledby="order-items" tabIndex={0}
              className="overflow-x-auto rounded-b-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
              <table className="w-full min-w-[27rem] text-left text-sm">
                <thead className="border-y border-[#E2E8F0] bg-slate-50 text-[#64748B]">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">Item</th>
                    <th scope="col" className="px-3 py-3 text-right font-semibold">Qty</th>
                    <th scope="col" className="whitespace-nowrap px-3 py-3 text-right font-semibold">Unit price</th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {order.items.map((item, index) => (
                    <tr key={`${item.name}-${index}`}>
                      <th scope="row" className="px-5 py-3.5 font-semibold">{item.name}</th>
                      <td className="px-3 py-3.5 text-right tabular-nums">{item.quantity}</td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums">{formatPanelOrderTotal(item.unit_price_centavos)}</td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums">{formatPanelOrderTotal(item.subtotal_centavos)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="border-t border-[#E2E8F0] px-5 py-4 text-sm text-[#64748B]">No items were recorded for this order.</p>
          )}
        </section>
        <section aria-labelledby="order-delivery" className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 id="order-delivery" className="text-base font-bold">Delivery details</h2>
          <dl className="mt-4 grid gap-x-5 gap-y-4 text-sm sm:grid-cols-2 xl:grid-cols-1">
            <div>
              <dt className="font-medium text-[#64748B]">Customer</dt>
              <dd className="mt-1 wrap-anywhere font-semibold">{order.customer_name}</dd>
            </div>
            <div>
              <dt className="font-medium text-[#64748B]">Phone</dt>
              <dd className="mt-1 wrap-anywhere font-semibold">{order.phone}</dd>
            </div>
            <div>
              <dt className="font-medium text-[#64748B]">Delivery address</dt>
              <dd className="mt-1 whitespace-pre-line wrap-anywhere font-semibold">{order.delivery_address}</dd>
            </div>
            <div>
              <dt className="font-medium text-[#64748B]">Branch</dt>
              <dd className="mt-1 wrap-anywhere font-semibold">{order.branch_name}</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  )
}
