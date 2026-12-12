'use client'

import { ShoppingCart } from 'lucide-react'
import { useGuestCart } from '@/features/cart/context'

export default function CartButton() {
  const { cart, setDrawerOpen } = useGuestCart()
  const count = cart?.item_count ?? 0

  return (
    <button type="button" aria-label={`Open cart, ${count} items`} aria-haspopup="dialog"
      className="relative grid size-11 shrink-0 place-items-center rounded-lg hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
      onClick={() => setDrawerOpen(true)}>
      <ShoppingCart aria-hidden="true" className="size-6" />
      {count > 0 && <span aria-hidden="true" className="absolute top-0 right-0 grid min-w-5 place-items-center rounded-full bg-white px-1 text-xs font-bold text-[#10254c]">{count}</span>}
    </button>
  )
}
