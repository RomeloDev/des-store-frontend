import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import StorefrontPageHeader from '@/app/(storefront)/_components/StorefrontPageHeader'
import { getCategory, getPaginatedProductsByCategory } from '@/features/storefront/api'
import CategoryCatalogView, {
  type CategorySectionData,
} from '@/features/storefront/components/CategoryCatalogView'
import StorefrontFooter from '@/features/storefront/components/StorefrontFooter'

interface CategoryPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params
  const category = await getCategory(slug).catch(() => null)

  if (!category) {
    return { title: 'Category not found | DES Strong Motors' }
  }

  return {
    title: `${category.name} | DES Strong Motors`,
    description: `Browse ${category.name} products at DES Strong Motors.`,
  }
}

async function CategoryCatalogLoader({ params }: CategoryPageProps) {
  const { slug } = await params
  const category = await getCategory(slug)

  if (!category) {
    notFound()
  }

  const isParentWithChildren = category.children.length > 0
  const targets = isParentWithChildren
    ? category.children
    : [{ name: category.name, slug: category.slug }]

  const sections: CategorySectionData[] = await Promise.all(
    targets.map(async (target) => ({
      name: target.name,
      slug: target.slug,
      initialPageData: await getPaginatedProductsByCategory(target.slug, 1),
    })),
  )

  return (
    <CategoryCatalogView
      categoryName={category.name}
      sections={sections}
      isParentWithChildren={isParentWithChildren}
    />
  )
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <>
      <StorefrontPageHeader />
      <Suspense
        fallback={
          <main id="main-content" className="flex-1 bg-[#eef5fb] px-4 py-12 sm:px-8">
            <p role="status" className="mx-auto max-w-7xl text-sm text-slate-600">
              Loading category products…
            </p>
          </main>
        }
      >
        <CategoryCatalogLoader params={params} />
      </Suspense>
      <StorefrontFooter />
    </>
  )
}

