import type {
  CategoryLink,
  CategoryTreeNode,
  PaginatedResponse,
  ProductCard,
  ProductDetail,
} from './types'

export type CategoryDetail = CategoryLink & { id?: number; children: CategoryLink[] }

const MAX_CATEGORY_DEPTH = 3

async function fetchStorefrontRaw<T>(path: string, allowNotFound: true): Promise<T | null>
async function fetchStorefrontRaw<T>(path: string, allowNotFound?: false): Promise<T>
async function fetchStorefrontRaw<T>(path: string, allowNotFound = false): Promise<T | null> {
  const baseUrl = process.env.STOREFRONT_API_URL
  if (!baseUrl) throw new Error('STOREFRONT_API_URL environment variable is not defined')

  const response = await fetch(`${baseUrl}${path}`, { cache: 'no-store' })
  if (allowNotFound && response.status === 404) return null
  if (!response.ok) throw new Error(`Could not load storefront data: ${path}`)

  return (await response.json()) as T
}

export async function getTopLevelCategories(): Promise<CategoryLink[]> {
  const body = await fetchStorefrontRaw<{ data: CategoryLink[] }>('/categories')
  return body.data
}

export async function getCategory(slug: string): Promise<CategoryDetail | null> {
  const body = await fetchStorefrontRaw<{ data: CategoryDetail }>(
    `/categories/${encodeURIComponent(slug)}`,
    true,
  )
  return body ? body.data : null
}

async function resolveCategoryNode(
  category: CategoryLink,
  depth: number,
): Promise<CategoryTreeNode> {
  const href = `/categories/${encodeURIComponent(category.slug)}`

  if (depth >= MAX_CATEGORY_DEPTH) {
    return { ...category, href, children: [] }
  }

  const detail = await getCategory(category.slug).catch(() => null)
  const rawChildren = detail?.children ?? []
  const children = await Promise.all(
    rawChildren.map((child) => resolveCategoryNode(child, depth + 1)),
  )

  return {
    ...category,
    href,
    children,
  }
}

/**
 * Dynamically fetch all top-level categories and recursively resolve
 * their children from Laravel's `showByCategory` endpoint.
 */
export async function getCategoryTree(): Promise<CategoryTreeNode[]> {
  const topLevel = await getTopLevelCategories()
  return Promise.all(topLevel.map((category) => resolveCategoryNode(category, 0)))
}

export async function getPaginatedProductsByCategory(
  slug: string,
  page = 1,
): Promise<PaginatedResponse<ProductCard>> {
  const safePage = Number.isInteger(page) && page > 0 ? page : 1
  const body = await fetchStorefrontRaw<PaginatedResponse<ProductCard>>(
    `/categories/${encodeURIComponent(slug)}/products?page=${safePage}`,
  )
  return {
    data: body.data,
    meta: body.meta,
  }
}

export async function getProductsByCategory(slug: string): Promise<ProductCard[]> {
  const result = await getPaginatedProductsByCategory(slug, 1)
  return result.data
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const body = await fetchStorefrontRaw<{ data: ProductDetail }>(
    `/products/${encodeURIComponent(slug)}`,
    true,
  )
  return body ? body.data : null
}
