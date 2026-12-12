import type { Metadata } from 'next'
import { io } from 'next/cache'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import StorefrontPageHeader from '@/app/(storefront)/_components/StorefrontPageHeader'
import { getProductBySlug, getProductReviews, getProductsByCategory } from '@/features/storefront/api'
import ProductDetailView from '@/features/storefront/components/ProductDetailView'
import StorefrontFooter from '@/features/storefront/components/StorefrontFooter'

interface StoreProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: StoreProductPageProps): Promise<Metadata> {
  await io()
  const { slug } = await params
  const product = await getProductBySlug(slug).catch(() => null)

  if (!product) {
    return { title: 'Product not found | DES Strong Motors' }
  }

  return {
    title: `${product.name} | DES Strong Motors`,
    description: product.short_description ?? `${product.brand.name} ${product.name}`,
  }
}

async function ProductDetailLoader({ params }: StoreProductPageProps) {
  await io()
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) {
    notFound()
  }

  const [categoryCards, reviews] = await Promise.all([
    getProductsByCategory(product.category.slug).catch(() => []),
    getProductReviews(product.slug).catch(() => null),
  ])
  const relatedProducts = categoryCards.filter((card) => card.products.slug !== product.slug)

  return <ProductDetailView product={product} relatedProducts={relatedProducts} reviews={reviews} />
}

export default function StoreProductPage({ params }: StoreProductPageProps) {
  return (
    <>
      <StorefrontPageHeader />
      <Suspense
        fallback={
          <main id="main-content" className="flex-1 bg-[#eef5fb] px-4 py-12 sm:px-8">
            <p role="status" className="mx-auto max-w-7xl text-sm text-slate-600">
              Loading product details…
            </p>
          </main>
        }
      >
        <ProductDetailLoader params={params} />
      </Suspense>
      <StorefrontFooter />
    </>
  )
}

