'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { PaginatedResponse, ProductCard } from '@/features/storefront/types'
import ApplianceProductGrid from './ApplianceProductGrid'
import PaginationBar from './PaginationBar'

interface CategoryProductSectionProps {
  title: string
  slug: string
  initialPageData: PaginatedResponse<ProductCard>
  showSeeMore?: boolean
}

export default function CategoryProductSection({
  title,
  slug,
  initialPageData,
  showSeeMore = false,
}: CategoryProductSectionProps) {
  const [pageData, setPageData] = useState<PaginatedResponse<ProductCard>>(initialPageData)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handlePageChange(nextPage: number) {
    if (nextPage === pageData.meta.current_page || isLoading) return
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `/api/storefront/categories/${encodeURIComponent(slug)}/products?page=${nextPage}`,
      )
      if (!response.ok) throw new Error('Failed to load page')
      const nextData = (await response.json()) as PaginatedResponse<ProductCard>
      setPageData(nextData)
    } catch {
      setError('Could not load products for that page. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section id={slug} aria-labelledby={`${slug}-heading`} className="scroll-mt-24">
      <div className="rounded-md bg-[#ff4b3a] px-4 py-2 text-center shadow-sm">
        <h2
          id={`${slug}-heading`}
          className="text-base font-bold uppercase tracking-wide text-white sm:text-lg"
        >
          {title}
        </h2>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-[#ad2620]">
          {error}
        </p>
      )}

      <div aria-busy={isLoading} className={isLoading ? 'opacity-60 transition-opacity' : undefined}>
        <ApplianceProductGrid
          cards={pageData.data}
          emptyMessage={`No products found in ${title}.`}
        />
      </div>

      <PaginationBar
        currentPage={pageData.meta.current_page}
        lastPage={pageData.meta.last_page}
        isLoading={isLoading}
        onPageChange={handlePageChange}
      />

      {showSeeMore && (
        <div className="mt-6 flex justify-center">
          <Link
            href={`/categories/${encodeURIComponent(slug)}`}
            className="inline-flex min-h-10 items-center justify-center rounded-md bg-[#1429a6] px-7 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#102178]"
          >
            See More
          </Link>
        </div>
      )}
    </section>
  )
}

