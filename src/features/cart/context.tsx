'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { cartRequest } from '@/features/cart/api'
import { emptyGuestCart, type AddCartItem, type CheckoutInput, type GuestCart } from '@/features/cart/types'

interface CartContextValue {
  cart: GuestCart | null
  isBusy: boolean
  error: string | null
  drawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  reload: () => Promise<void>
  addItem: (input: AddCartItem, showDrawer?: boolean) => Promise<void>
  setQuantity: (id: number, quantity: number) => Promise<void>
  removeItem: (id: number) => Promise<void>
  applyCoupon: (code: string) => Promise<void>
  removeCoupon: () => Promise<void>
  placeOrder: (input: CheckoutInput) => Promise<string>
}

const CartContext = createContext<CartContextValue | null>(null)

export default function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<GuestCart | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const busy = useRef(false)
  const revision = useRef(0)

  const reload = useCallback(async () => {
    const requestRevision = ++revision.current
    try {
      const data = await cartRequest<GuestCart>()
      if (revision.current === requestRevision && !busy.current) {
        setCart(data)
        setError(null)
      }
    } catch {
      if (revision.current === requestRevision && !busy.current) setError('Could not load your cart.')
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => void reload(), 0)
    return () => {
      window.clearTimeout(timer)
      revision.current += 1
    }
  }, [reload])

  async function run<T>(action: () => Promise<T>): Promise<T> {
    if (busy.current) throw new Error('Wait for the current cart change to finish.')
    busy.current = true
    revision.current += 1
    setIsBusy(true)
    setError(null)
    try {
      return await action()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not update the cart.')
      throw reason
    } finally {
      busy.current = false
      setIsBusy(false)
    }
  }

  async function update(path: string, method: string, input?: unknown) {
    await run(async () => {
      setCart(await cartRequest<GuestCart>(path, { method, body: JSON.stringify(input) }))
    })
  }

  return (
    <CartContext.Provider value={{
      cart, isBusy, error, drawerOpen, setDrawerOpen, reload,
      addItem: async (input, showDrawer = true) => {
        await update('/items', 'POST', input)
        if (showDrawer) setDrawerOpen(true)
      },
      setQuantity: (id, quantity) => update(`/items/${id}`, 'PATCH', { quantity }),
      removeItem: (id) => update(`/items/${id}`, 'DELETE'),
      applyCoupon: (code) => update('/coupon', 'PUT', { code }),
      removeCoupon: () => update('/coupon', 'DELETE'),
      placeOrder: (input) => run(async () => {
        const result = await cartRequest<{ reference: string }>('/checkout', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        setCart(emptyGuestCart)
        return result.reference
      }),
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useGuestCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('CartProvider is missing')
  return cart
}
