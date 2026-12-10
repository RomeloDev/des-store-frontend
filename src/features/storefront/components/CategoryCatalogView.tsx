import Link from 'next/link'
import type { PaginatedResponse, ProductCard } from '@/features/storefront/types'
import CategoryProductSection from './CategoryProductSection'

interface CategorySectionData {
  name: string
  slug: string
  direct: boolean
  initialPageData: PaginatedResponse<ProductCard>
}

interface CategoryCatalogViewProps {
  categoryName: string
  sections: CategorySectionData[]
  isParentWithChildren: boolean
}

export default function CategoryCatalogView({
  categoryName,
  sections,
  isParentWithChildren,
}: CategoryCatalogViewProps) {
  return (
    <main id="main-content" className="flex-1 bg-[#eef5fb] text-[#10254c]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-slate-600"
        >
          <Link href="/" className="hover:text-[#1429a6] hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#10254c]">{categoryName}</span>
        </nav>

        <h1 className="sr-only">{categoryName}</h1>

        <div className="space-y-10">
          {sections.map((section) => (
            <CategoryProductSection
              key={section.slug}
              title={section.name}
              slug={section.slug}
              initialPageData={section.initialPageData}
              direct={section.direct}
              showSeeMore={isParentWithChildren && !section.direct}
            />
          ))}
        </div>
      </div>
    </main>
  )
}

