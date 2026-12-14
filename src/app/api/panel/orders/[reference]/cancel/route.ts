import { forwardPanelCancellation } from '@/features/panel/server'

export async function POST(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params
  return forwardPanelCancellation(request, reference)
}
