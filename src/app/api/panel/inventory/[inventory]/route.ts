import { forwardPanelInventoryAdjustment } from '@/features/panel/server'

export async function PATCH(request: Request, { params }: { params: Promise<{ inventory: string }> }) {
  const { inventory } = await params
  return forwardPanelInventoryAdjustment(request, inventory)
}
