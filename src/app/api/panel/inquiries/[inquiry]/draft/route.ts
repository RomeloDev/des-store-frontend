import { forwardPanelInquiryDraft } from '@/features/panel/server'

export async function POST(request: Request, { params }: { params: Promise<{ inquiry: string }> }) {
  const { inquiry } = await params
  return forwardPanelInquiryDraft(request, inquiry)
}
