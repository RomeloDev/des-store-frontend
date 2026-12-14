import { io } from 'next/cache.js'
import type {
  CategoryLink,
  CategoryTreeNode,
  FeaturedProductSection,
  HomepageSlideGroups,
  InquiryInput,
  PaginatedResponse,
  ProductCard,
  ProductDetail,
  ProductImage,
  ProductReview,
} from './types'

export type CategoryDetail = CategoryLink & { id?: number; children: CategoryLink[] }

const MAX_CATEGORY_DEPTH = 3

function getStorefrontApiUrl() {
  const baseUrl = process.env.STOREFRONT_API_URL
  if (!baseUrl) throw new Error('STOREFRONT_API_URL environment variable is not defined')
  return baseUrl
}

export function postProductReview(slug: string, payload: unknown): Promise<Response> {
  return fetch(`${getStorefrontApiUrl()}/products/${encodeURIComponent(slug)}/reviews`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  })
}

export function postInquiry(payload: InquiryInput): Promise<Response> {
  return fetch(`${getStorefrontApiUrl()}/inquiries`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  })
}

function resolveProductImage(image: ProductImage): ProductImage {
  if (!image.path || /^https?:\/\//i.test(image.path)) return image

  const origin = new URL(process.env.NEXT_PUBLIC_STOREFRONT_ORIGIN ?? getStorefrontApiUrl()).origin
  return { ...image, path: `${origin}/${image.path.replace(/^\/+/, '')}` }
}

export class StorefrontApiError extends Error {
  readonly status: number

  constructor(status: number, path: string) {
    super(`Could not load storefront data (${status}): ${path}`)
    this.status = status
  }
}

async function fetchStorefrontRaw<T>(path: string, allowNotFound: true): Promise<T | null>
async function fetchStorefrontRaw<T>(path: string, allowNotFound?: false): Promise<T>
async function fetchStorefrontRaw<T>(path: string, allowNotFound = false): Promise<T | null> {
  const response = await fetch(`${getStorefrontApiUrl()}${path}`, { cache: 'no-store' })
  if (allowNotFound && response.status === 404) return null
  if (!response.ok) throw new StorefrontApiError(response.status, path)

  return (await response.json()) as T
}

export async function getTopLevelCategories(): Promise<CategoryLink[]> {
  const body = await fetchStorefrontRaw<{ data: CategoryLink[] }>('/categories')
  return body.data.map((category) => ({ ...category, icon: category.icon ?? null }))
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
    icon: detail?.icon ?? category.icon ?? null,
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

/**
 * Download a category SVG icon and inline it as a data URL.
 * CSS masks cannot load the icon directly because storage responses lack CORS headers.
 */
export async function getCategoryIconDataUrl(iconUrl: string): Promise<string | null> {
  try {
    const response = await fetch(iconUrl, { cache: 'no-store' })
    if (!response.ok) return null

    const svg = await response.text()
    if (!svg.trimStart().startsWith('<svg')) return null

    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  } catch {
    return null
  }
}

export async function getPaginatedProductsByCategory(
  slug: string,
  page = 1,
  direct = false,
): Promise<PaginatedResponse<ProductCard>> {
  const safePage = Number.isInteger(page) && page > 0 ? page : 1
  const query = `page=${safePage}${direct ? '&direct=1' : ''}`
  const body = await fetchStorefrontRaw<PaginatedResponse<ProductCard>>(
    `/categories/${encodeURIComponent(slug)}/products?${query}`,
  )
  return {
    data: body.data.map((card) => card.image ? { ...card, image: resolveProductImage(card.image) } : card),
    meta: body.meta,
  }
}

export async function getCategoryProductSections(category: CategoryDetail) {
  const targets = [
    { name: category.name, slug: category.slug, direct: category.children.length > 0 },
    ...category.children.map((child) => ({ ...child, direct: false })),
  ]
  const sections = await Promise.all(targets.map(async (target) => ({
    ...target,
    initialPageData: await getPaginatedProductsByCategory(target.slug, 1, target.direct),
  })))

  return sections.filter(({ direct, initialPageData }) => !direct || initialPageData.meta.total > 0)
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
  return body ? { ...body.data, images: body.data.images.map(resolveProductImage) } : null
}

export async function getHomepageSlides(): Promise<HomepageSlideGroups> {
  await io()
  const { data } = await fetchStorefrontRaw<{ data: HomepageSlideGroups }>('/homepage-slides');

  return data;
}

export async function getFeaturedProducts(): Promise<FeaturedProductSection[]> {
  await io()
  const { data } = await fetchStorefrontRaw<{ data: FeaturedProductSection[] }>(
    '/featured-products',
  );

  return data.map((section) => ({
    ...section,
    products: section.products.map((card) => 
      card.image ? { ...card, image: resolveProductImage(card.image) } : card,
    ),
  }));
}

export async function getProductReviews(slug: string): Promise<ProductReview[]> {
  const  { data } = await fetchStorefrontRaw<{ data: ProductReview[] }>(
    `/products/${encodeURIComponent(slug)}/reviews`,
  );

  return data;
}
