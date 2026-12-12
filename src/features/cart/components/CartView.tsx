'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Minus, Plus } from 'lucide-react'
import CartItemImage from '@/features/cart/components/CartItemImage'
import { useGuestCart } from '@/features/cart/context'
import CartSummary from '@/features/cart/components/CartSummary'
import { formatPeso } from '@/lib/utils'

export default function CartView() {
  const { cart, isBusy, error, reload, setQuantity, removeItem, applyCoupon, removeCoupon } = useGuestCart()
  const [code, setCode] = useState('')

  async function submitCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await applyCoupon(code.trim())
      setCode('')
    } catch {
      // CartProvider displays the API error.
    }
  }

  return (
    <main id="main-content" className="flex-1 bg-[#f2f7fc] text-[#10254c]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="mb-5 text-3xl font-bold">Shopping cart</h1>
        {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {!cart ? (
          error ? <button onClick={() => void reload()} className="underline">Retry</button> : <p role="status">Loading cart…</p>
        ) : cart.items.length === 0 ? (
          <div className="space-y-3 rounded-xl bg-white p-6">
            <p>Your cart is empty.</p>
            <Link href="/" className="font-semibold text-[#1429a6] underline">Continue shopping</Link>
          </div>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="space-y-4">
              <ul className="divide-y rounded-xl border border-slate-200 bg-white">
                {cart.items.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
                    <CartItemImage path={item.image_path} />
                    <div className="min-w-0 flex-1 basis-40">
                      <Link href={`/store/${item.product_slug}`} className="font-semibold hover:underline">{item.name}</Link>
                      <p className="text-sm text-slate-600">{formatPeso(item.unit_price_centavos / 100)} each</p>
                      {item.quantity > item.available_quantity && (
                        <p className="text-sm text-red-800">
                          {item.available_quantity ? `Only ${item.available_quantity} available` : 'Out of stock at this branch'}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center overflow-hidden rounded-lg border">
                      <button type="button" aria-label={`Decrease quantity for ${item.name}`}
                        disabled={isBusy || item.quantity <= 1 || item.available_quantity === 0}
                        onClick={() => void setQuantity(item.id, Math.min(item.quantity - 1, item.available_quantity)).catch(() => {})}
                        className="px-3 py-2 hover:bg-slate-100 disabled:opacity-40"><Minus className="size-4" /></button>
                      <span className="min-w-6 text-center text-sm tabular-nums">{item.quantity}</span>
                      <button type="button" aria-label={`Increase quantity for ${item.name}`}
                        disabled={isBusy || item.quantity >= item.available_quantity}
                        onClick={() => void setQuantity(item.id, item.quantity + 1).catch(() => {})}
                        className="px-3 py-2 hover:bg-slate-100 disabled:opacity-40"><Plus className="size-4" /></button>
                    </div>
                    <div className="ml-auto text-right text-sm">
                      <p className="font-semibold">{formatPeso(item.subtotal_centavos / 100)}</p>
                      <button type="button" aria-label={`Remove ${item.name}`} disabled={isBusy}
                        onClick={() => void removeItem(item.id).catch(() => {})}
                        className="text-red-800 underline disabled:opacity-40">Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                {cart.coupon ? (
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <p>Applied coupon <strong>{cart.coupon.code}</strong></p>
                    <button type="button" disabled={isBusy} onClick={() => void removeCoupon().catch(() => {})}
                      className="underline disabled:opacity-40">Remove coupon</button>
                  </div>
                ) : (
                  <form onSubmit={submitCoupon} className="space-y-2">
                    <label htmlFor="coupon-code" className="text-sm font-semibold">Coupon code</label>
                    <div className="flex flex-wrap gap-2">
                      <input id="coupon-code" value={code} onChange={(event) => setCode(event.target.value)}
                        maxLength={40} required className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm" />
                      <button disabled={isBusy || !code.trim()} className="rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-40">Apply</button>
                    </div>
                  </form>
                )}
              </div>
            </div>
            <CartSummary cart={cart}>
              {cart.can_checkout && !isBusy ? (
                <Link href="/checkout" className="block rounded-lg bg-[#bd241e] px-4 py-2.5 text-center font-semibold text-white hover:bg-[#9c1d18]">Checkout</Link>
              ) : (
                <p className="text-sm text-slate-600">{isBusy ? 'Updating cart…' : 'Adjust unavailable items to continue to checkout.'}</p>
              )}
              <Link href="/" className="block text-center text-sm font-semibold underline">Continue shopping</Link>
            </CartSummary>
          </div>
        )}
      </div>
    </main>
  )
}
