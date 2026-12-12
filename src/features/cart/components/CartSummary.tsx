import type { ReactNode } from 'react'
import type { GuestCart } from '@/features/cart/types'
import { formatPeso } from '@/lib/utils'

export default function CartSummary({ cart, children }: { cart: GuestCart; children?: ReactNode }) {
  return (
    <aside aria-label="Order summary" className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold">Order summary</h2>
      {cart.branch && <p className="text-sm text-slate-600">Fulfilled by {cart.branch.name}</p>}
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-4"><dt>Subtotal</dt><dd>{formatPeso(cart.subtotal_centavos / 100)}</dd></div>
        {cart.coupon && (
          <div className="flex justify-between gap-4"><dt>Discount</dt><dd>−{formatPeso(cart.discount_centavos / 100)}</dd></div>
        )}
        <div className="flex justify-between gap-4 border-t pt-3 text-base font-bold">
          <dt>Total</dt><dd>{formatPeso(cart.total_centavos / 100)}</dd>
        </div>
      </dl>
      {children}
    </aside>
  )
}
