import { useState } from 'react'
import type { PaginatedResponse, ProductCard } from '@/features/storefront/types'

type ProductPage = PaginatedResponse<ProductCard>

export async function fetchCategoryProductPage(slug: string, page: number, direct: boolean): Promise<ProductPage> {
  const query = new URLSearchParams({ page: String(page) })
  if (direct) query.set('direct', '1')
  const response = await fetch(`/api/storefront/categories/${encodeURIComponent(slug)}/products?${query}`)
  if (!response.ok) throw new Error('Could not load products for that page. Please try again.')
  return response.json()
}

export function useCategoryPagination(slug: string, initialPageData: ProductPage, direct: boolean) {
  const [loadedPage, setLoadedPage] = useState<ProductPage | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pageData = loadedPage ?? initialPageData

  async function changePage(nextPage: number) {
    if (nextPage === pageData.meta.current_page || isLoading) return
    setIsLoading(true)
    setError(null)

    try {
      setLoadedPage(await fetchCategoryProductPage(slug, nextPage, direct))
    } catch {
      setError('Could not load products for that page. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return { pageData, isLoading, error, changePage }
}
