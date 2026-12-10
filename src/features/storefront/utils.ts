import { formatPeso } from '@/lib/utils'
import type { BranchInventoryItem, ProductAction, ProductKind } from './types'

export { formatPeso }

/** Sum active branch inventory quantities, or return null when no rows exist. */
export function getTotalBranchStock(branchInventory: BranchInventoryItem[]): number | null {
  if (branchInventory.length === 0) return null
  return branchInventory.reduce((total, row) => total + row.quantity, 0)
}

/**
 * Determine the available storefront action for a product:
 * Vehicles allow inquiries regardless of stock. Appliances use the selected branch.
 */
export function getProductAction(
  kind: ProductKind,
  selectedBranchStock: number | null,
): ProductAction {
  if (kind !== 'appliance') {
    return {
      type: 'inquiry',
      label: 'Inquire about this model',
      canPurchase: false,
    }
  }

  if (selectedBranchStock !== null && selectedBranchStock > 0) {
    return {
      type: 'checkout',
      label: 'Add to cart',
      canPurchase: true,
    }
  }

  return {
    type: 'sold-out',
    label: selectedBranchStock === null ? 'Check branch availability' : 'Sold out',
    canPurchase: false,
  }
}

