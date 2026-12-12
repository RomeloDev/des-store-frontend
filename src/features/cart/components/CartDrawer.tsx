'use client'

import Link from 'next/link'
import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { formatPeso } from '@/lib/utils'
import CartItemImage from '@/features/cart/components/CartItemImage'
import { useGuestCart } from '@/features/cart/context'

export default function CartDrawer() {
  const { cart, error, isBusy, reload, drawerOpen, setDrawerOpen, removeItem } = useGuestCart()
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const close = () => setDrawerOpen(false)

  useEffect(() => {
    const element = dialog.current
    if (drawerOpen && element && !element.open) element.showModal()
    if (!drawerOpen && element?.open) element.close()
  }, [drawerOpen])

  return (
    <dialog ref={dialog} aria-labelledby={title} onClose={close}
      onClick={(event) => { if (event.target === event.currentTarget) close() }}
      className="fixed right-0 left-auto top-0 m-0 ml-auto h-dvh max-h-none w-full max-w-sm border-0 bg-white p-0 text-[#10254c] shadow-2xl backdrop:bg-slate-950/45">
      <div className="flex min-h-full flex-col gap-5 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id={title} className="text-xl font-bold">Your cart</h2>
          <button type="button" aria-label="Close cart" onClick={close} className="grid size-10 place-items-center rounded-lg hover:bg-slate-100">
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        {cart?.branch && <p className="text-sm text-slate-600">Branch: {cart.branch.name}</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {!cart && (error
          ? <button type="button" className="self-start font-semibold underline" onClick={() => void reload()}>Retry</button>
          : <p role="status" className="text-sm text-slate-600">Loading cart…</p>)}
        {cart?.items.length === 0 && <p className="text-sm text-slate-600">Your cart is empty.</p>}
        {!!cart?.items.length && (
          <>
            <ul className="divide-y divide-slate-200">
              {cart.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <CartItemImage path={item.image_path} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/store/${item.product_slug}`} onClick={close} className="text-sm font-semibold hover:underline">{item.name}</Link>
                    <p className="text-sm text-slate-600">{item.quantity} × {formatPeso(item.unit_price_centavos / 100)}</p>
                  </div>
                  <button type="button" disabled={isBusy} aria-label={`Remove ${item.name}`}
                    onClick={() => void removeItem(item.id).catch(() => {})}
                    className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-50">
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-y border-slate-200 py-4 font-semibold">
              <span>Subtotal</span><span>{formatPeso(cart.subtotal_centavos / 100)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={close} className="rounded-lg border border-slate-300 p-2.5 text-center text-sm font-semibold hover:bg-slate-50">View cart</Link>
              {cart.can_checkout
                ? <Link href="/checkout" onClick={close} className="rounded-lg bg-[#1429a6] p-2.5 text-center text-sm font-semibold text-white">Checkout</Link>
                : <span className="rounded-lg bg-slate-100 p-2.5 text-center text-sm font-semibold text-slate-600">Checkout unavailable</span>}
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
