'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useGuestCart } from '@/features/cart/context'
import { ClipboardList, MapPin, MessageCircle, Minus, Plus, ShoppingCart } from 'lucide-react'
import type { BranchInventoryItem, ProductKind } from '@/features/storefront/types'
import { getProductAction, getTotalBranchStock } from '@/features/storefront/utils'
import ProductInquiryForm from './ProductInquiryForm'

interface ProductPurchasePanelProps {
  productName: string
  productSlug: string
  kind: ProductKind
  branchInventory: BranchInventoryItem[]
}

const installmentUrl = 'https://desstrongmotors.com/application-form/'
const contactUrl = 'https://desstrongmotors.com/contact-us/'

export default function ProductPurchasePanel({
  productName,
  productSlug,
  kind,
  branchInventory,
}: ProductPurchasePanelProps) {
  const router = useRouter()
  const { addItem, isBusy } = useGuestCart()
  const [selectedBranchSlug, setSelectedBranchSlug] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [notice, setNotice] = useState<string | null>(null)

  const selectedBranch = branchInventory.find((row) => row.branch.slug === selectedBranchSlug)
  const action = getProductAction(kind, selectedBranch?.quantity ?? null)
  const acceptsInquiry = kind === 'motorcycle' || kind === 'bajaj'
  const totalStock = getTotalBranchStock(branchInventory)
  const maxQuantity = selectedBranch?.quantity ?? 0
  const needsBranch = kind === 'appliance' && !selectedBranch && (totalStock ?? 0) > 0

  async function addToCart(checkout: boolean) {
    if (!selectedBranch || action.type !== 'checkout') return
    setNotice(null)
    try {
      await addItem({
        product_slug: productSlug,
        branch_slug: selectedBranch.branch.slug,
        quantity,
      }, !checkout)
      if (checkout) router.push('/checkout')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not add this product to the cart.')
    }
  }

  function updateQuantity(next: number) {
    const clamped = Math.min(maxQuantity, Math.max(1, next))
    setQuantity(clamped)
  }

  return (
    <div className="mt-5 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {totalStock === null ? (
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            Branch stock unconfirmed
          </span>
        ) : totalStock > 0 ? (
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {totalStock} in stock across branches
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-[#ad2620]">
            Out of stock
          </span>
        )}
      </div>

      {branchInventory.length > 0 && (
        <div className="rounded-xl border border-[#d9e6f2] bg-[#f8fbff] p-3">
          <label
            htmlFor="branch-inventory-select"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#10254c]"
          >
            <MapPin aria-hidden="true" className="size-3.5 text-[#315c91]" />
            Store inventory by branch
          </label>
          <select
            id="branch-inventory-select"
            value={selectedBranch?.branch.slug ?? ''}
            onChange={(event) => {
              setSelectedBranchSlug(event.target.value)
              setQuantity(1)
              setNotice(null)
            }}
            className="mt-2 block w-full rounded-lg border border-[#c5d7ea] bg-white px-3 py-2 text-sm text-[#10254c] outline-none focus:border-[#1429a6] focus:ring-2 focus:ring-[#1429a6]/20"
          >
            <option value="">Choose a branch</option>
            {branchInventory.map((row) => (
              <option key={row.branch.slug} value={row.branch.slug} disabled={kind === 'appliance' && row.quantity < 1}>
                {row.branch.name} — {row.quantity > 0 ? `${row.quantity} available` : 'Out of stock'}
              </option>
            ))}
          </select>
        </div>
      )}

      {action.type === 'checkout' ? (
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-lg border border-[#c5d7ea] bg-white">
            <button
              type="button"
              onClick={() => updateQuantity(quantity - 1)}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="grid size-10 place-items-center text-[#10254c] hover:bg-[#eef5fb] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus aria-hidden="true" className="size-4" />
            </button>
            <span
              aria-label="Selected quantity"
              className="w-10 text-center text-sm font-semibold tabular-nums"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(quantity + 1)}
              disabled={quantity >= maxQuantity}
              aria-label="Increase quantity"
              className="grid size-10 place-items-center text-[#10254c] hover:bg-[#eef5fb] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus aria-hidden="true" className="size-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => void addToCart(true)}
            disabled={isBusy}
            className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-[#d73128] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#bd241e] disabled:opacity-50"
          >
            Buy now
          </button>

          <button
            type="button"
            onClick={() => void addToCart(false)}
            disabled={isBusy}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#bd241e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9c1d18] disabled:opacity-50"
          >
            <ShoppingCart aria-hidden="true" className="size-4" />
            {action.label}
          </button>
        </div>
      ) : action.type === 'inquiry' ? (
        acceptsInquiry ? (
          <ProductInquiryForm productName={productName} productSlug={productSlug} />
        ) : (
          <a
            href={contactUrl}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#1429a6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#102178]"
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            Contact us about this model
          </a>
        )
      ) : (
        <button
          type="button"
          disabled
          className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-lg bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600"
        >
          {needsBranch ? 'Choose an in-stock branch to add to cart' : action.label}
        </button>
      )}

      {notice && (
        <p role="status" className="rounded-lg border border-[#c5d7ea] bg-[#eef5fb] px-3.5 py-2.5 text-xs font-medium text-[#10254c]">
          {notice}
        </p>
      )}

      <a
        href={installmentUrl}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#ffe600] px-5 py-2.5 text-sm font-bold text-[#10254c] transition-colors hover:bg-[#f2da00]"
      >
        <ClipboardList aria-hidden="true" className="size-4" />
        Apply Online Installment
      </a>

      <div className="pt-1 text-center">
        <a
          href={contactUrl}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#1429a6] hover:underline"
        >
          <MessageCircle aria-hidden="true" className="size-4" />
          Get in touch with us
        </a>
      </div>
    </div>
  )
}

