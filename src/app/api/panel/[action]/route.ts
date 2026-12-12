import { forwardPanelAuth } from '@/features/panel/server'

type Context = { params: Promise<{ action: string }> }

export async function GET(request: Request, { params }: Context) {
  const { action } = await params
  if (action !== 'csrf-cookie') return new Response(null, { status: 404 })
  return forwardPanelAuth(request, action)
}

export async function POST(request: Request, { params }: Context) {
  const { action } = await params
  if (action !== 'login' && action !== 'logout') return new Response(null, { status: 404 })
  return forwardPanelAuth(request, action)
}
