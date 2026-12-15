import { forwardPanelInquiryStatus } from '@/features/panel/server'

export async function PATCH(request: Request, { params }: { params: Promise<{ inquiry: string }> }) {
  const { inquiry } = await params
  return forwardPanelInquiryStatus(request, inquiry)
}
