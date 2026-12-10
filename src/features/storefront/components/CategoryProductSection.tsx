'use client'

import Link from 'next/link'
import { useCategoryPagination } from '@/features/storefront/hooks/useCategoryPagination'
import type { PaginatedResponse, ProductCard } from '@/features/storefront/types'
import ApplianceProductGrid from './ApplianceProductGrid'
import PaginationBar from './PaginationBar'

interface CategoryProductSectionProps {
  title: string
  slug: string
  initialPageData: PaginatedResponse<ProductCard>
  direct: boolean
  showSeeMore?: boolean
}

export default function CategoryProductSection({
  title,
  slug,
  initialPageData,
  direct,
  showSeeMore = false,
}: CategoryProductSectionProps) {
  const { pageData, isLoading, error, changePage } = useCategoryPagination(slug, initialPageData, direct)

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
        onPageChange={changePage}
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

