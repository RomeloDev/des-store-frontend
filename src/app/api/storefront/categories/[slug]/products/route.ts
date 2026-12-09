import { NextResponse } from 'next/server'
import { getPaginatedProductsByCategory } from '@/features/storefront/api'

interface RouteContext {
  params: Promise<{ slug: string }>
}

export async function GET(request: Request, context: RouteContext) {
  const { slug } = await context.params
  const { searchParams } = new URL(request.url)
  const rawPage = Number(searchParams.get('page') ?? '1')
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1

  try {
    const data = await getPaginatedProductsByCategory(slug, page)
    return NextResponse.json(data)
  } catch {
    return NextResponse.json(
      { error: 'Unable to load category products' },
      { status: 502 },
    )
  }
}

