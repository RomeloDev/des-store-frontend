import { formatPeso } from '@/lib/utils'
import type { BranchInventoryItem, ProductAction, ProductKind } from './types'

export { formatPeso }

const ASSET_BASE_URL = (
  process.env.NEXT_PUBLIC_STOREFRONT_ORIGIN ?? 'http://127.0.0.1:8000'
).replace(/\/$/, '')

/** Resolve relative Laravel storage paths to the backend origin. */
export function resolveStorefrontImageUrl(path: string | null | undefined): string | null {
  if (!path) return null
  if (/^https?:\/\//i.test(path)) return path
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${ASSET_BASE_URL}${normalized}`
}

/** Sum active branch inventory quantities, or return null when no rows exist. */
export function getTotalBranchStock(branchInventory: BranchInventoryItem[]): number | null {
  if (branchInventory.length === 0) return null
  return branchInventory.reduce((total, row) => total + row.quantity, 0)
}

/**
 * Determine the available storefront action for a product:
 * - Vehicles (motorcycle / bajaj) always allow inquiries, even at 0 stock.
 * - Appliances allow checkout when total stock > 0, otherwise sold-out.
 */
export function getProductAction(
  kind: ProductKind | undefined,
  branchInventory: BranchInventoryItem[],
): ProductAction {
  if (kind === 'motorcycle' || kind === 'bajaj') {
    return {
      type: 'inquiry',
      label: 'Inquire about this model',
      canPurchase: false,
    }
  }

  const totalStock = getTotalBranchStock(branchInventory)
  if (totalStock !== null && totalStock > 0) {
    return {
      type: 'checkout',
      label: 'Add to cart',
      canPurchase: true,
    }
  }

  return {
    type: 'sold-out',
    label: totalStock === null ? 'Check branch availability' : 'Sold out',
    canPurchase: false,
  }
}

