'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { CartRequestError } from '@/features/cart/api'
import { useGuestCart } from '@/features/cart/context'
import CartSummary from '@/features/cart/components/CartSummary'

const fieldClass = 'mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm'

export default function CheckoutView() {
  const { cart, isBusy, error, reload, placeOrder } = useGuestCart()
  const [reference, setReference] = useState<string | null>(null)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!cart?.can_checkout || !cart.quote) return
    const fields = new FormData(event.currentTarget)
    setCheckoutError(null)
    try {
      const orderReference = await placeOrder({
        customer_name: String(fields.get('customer_name')).trim(),
        phone: String(fields.get('phone')).trim(),
        delivery_address: String(fields.get('delivery_address')).trim(),
        quote: cart.quote,
      })
      setReference(orderReference)
    } catch (reason) {
      setCheckoutError(reason instanceof Error ? reason.message : 'Could not place your order.')
      if (reason instanceof CartRequestError && reason.status === 409) await reload()
    }
  }

  return (
    <main id="main-content" className="flex-1 bg-[#f2f7fc] text-[#10254c]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="mb-5 text-3xl font-bold">Guest checkout</h1>
        {reference ? (
          <section role="status" className="space-y-3 rounded-xl border bg-white p-6">
            <h2 className="text-lg font-bold">Order placed</h2>
            <p>Order reference <strong>{reference}</strong></p>
            <p>Payment method is cash on delivery.</p>
            <Link href="/" className="font-semibold text-[#1429a6] underline">Continue shopping</Link>
          </section>
        ) : (
          <>
            {(checkoutError || error) && (
              <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{checkoutError || error}</p>
            )}
            {!cart ? (
              error ? <button onClick={() => void reload()} className="underline">Retry</button> : <p role="status">Loading cart…</p>
            ) : !cart.items.length ? (
              <div className="space-y-3 rounded-xl border bg-white p-6">
                <p>Your cart is empty.</p>
                <Link href="/" className="font-semibold text-[#1429a6] underline">Continue shopping</Link>
              </div>
            ) : (
              <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <form onSubmit={checkout} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                  <h2 className="text-lg font-bold">Delivery details</h2>
                  <label className="block text-sm font-semibold">Full name
                    <input name="customer_name" autoComplete="name" required maxLength={255} className={fieldClass} />
                  </label>
                  <label className="block text-sm font-semibold">Phone number
                    <input name="phone" type="tel" autoComplete="tel" required maxLength={32} className={fieldClass} />
                  </label>
                  <label className="block text-sm font-semibold">Delivery address
                    <textarea name="delivery_address" autoComplete="street-address" required maxLength={1000} rows={3} className={fieldClass} />
                  </label>
                  <p className="rounded-lg bg-slate-100 p-3 text-sm">Payment method <strong>Cash on delivery</strong></p>
                  {!cart.can_checkout && <p className="text-sm text-red-800">Return to your cart to adjust unavailable items.</p>}
                  <button disabled={isBusy || !cart.can_checkout}
                    className="rounded-lg bg-[#bd241e] px-5 py-2.5 font-semibold text-white hover:bg-[#9c1d18] disabled:opacity-40">
                    {isBusy ? 'Placing order…' : 'Place order'}
                  </button>
                </form>
                <CartSummary cart={cart}>
                  <ul className="space-y-1 text-sm text-slate-600">
                    {cart.items.map((item) => <li key={item.id}>{item.quantity} × {item.name}</li>)}
                  </ul>
                  <Link href="/cart" className="block text-sm font-semibold underline">Back to cart</Link>
                </CartSummary>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
