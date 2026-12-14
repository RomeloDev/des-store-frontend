import { forwardPanelFulfillment } from '@/features/panel/server'

export async function POST(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params
  return forwardPanelFulfillment(request, reference)
}
