import { getPaginatedProductsByCategory, StorefrontApiError } from '@/features/storefront/api'

interface RouteContext {
  params: Promise<{ slug: string }>
}

export async function GET(request: Request, context: RouteContext) {
  const { slug } = await context.params
  const { searchParams } = new URL(request.url)
  const rawPage = Number(searchParams.get('page') ?? '1')
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1

  try {
    const data = await getPaginatedProductsByCategory(slug, page, searchParams.get('direct') === '1')
    return Response.json(data)
  } catch (error) {
    if (error instanceof StorefrontApiError && error.status === 404) {
      return Response.json({ error: 'Category not found' }, { status: 404 })
    }
    return Response.json(
      { error: 'Unable to load category products' },
      { status: 502 },
    )
  }
}

