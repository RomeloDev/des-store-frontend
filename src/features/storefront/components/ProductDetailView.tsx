import Link from 'next/link'
import { AlertCircle } from 'lucide-react'
import type { ProductCard, ProductDetail, ProductReview } from '@/features/storefront/types'
import { formatPeso } from '@/features/storefront/utils'
import ApplianceProductGrid from './ApplianceProductGrid'
import ProductDetailTabs from './ProductDetailTabs'
import ProductGallery from './ProductGallery'
import ProductPurchasePanel from './ProductPurchasePanel'

interface ProductDetailViewProps {
  product: ProductDetail
  relatedProducts: ProductCard[]
  reviews: ProductReview[] | null
}

export default function ProductDetailView({ product, relatedProducts, reviews }: ProductDetailViewProps) {
  const isOnSale = Boolean(product.price.on_sale && product.price.compare_at_amount)

  return (
    <main id="main-content" className="flex-1 bg-[#eef5fb] text-[#10254c]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
          <Link href="/" className="hover:text-[#1429a6] hover:underline">Home</Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/categories/${encodeURIComponent(product.category.slug)}`}
            className="hover:text-[#1429a6] hover:underline"
          >
            {product.category.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#10254c]">{product.name}</span>
        </nav>

        <div className="grid gap-8 rounded-3xl border border-[#d9e6f2] bg-white p-5 sm:p-8 lg:grid-cols-2">
          <ProductGallery
            productName={product.name}
            brandName={product.brand.name}
            images={product.images}
            onSale={isOnSale}
          />

          <div className="flex flex-col">
            {product.sku && (
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                SKU {product.sku}
              </p>
            )}
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1429a6] sm:text-3xl">
              {product.name}
            </h1>
            {product.short_description && (
              <p className="mt-2 text-sm text-slate-700">{product.short_description}</p>
            )}

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              {isOnSale && product.price.compare_at_amount && (
                <span className="text-base text-slate-500 line-through">
                  {formatPeso(product.price.compare_at_amount)}
                </span>
              )}
              <span className="text-2xl font-bold text-[#1429a6] sm:text-3xl">
                {formatPeso(product.price.amount)}
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-600">
              Note: Delivery fee is not included and may vary in your location from our nearest branch.
            </p>

            <div className="mt-4 flex gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950">
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold uppercase tracking-wide">Important</p>
                <p className="mt-1">
                  This product is subject for availability in your location. You may call us directly at (+63) 970 192 9564 or check store inventory below.
                </p>
              </div>
            </div>

            <ProductPurchasePanel
              productName={product.name}
              productSlug={product.slug}
              kind={product.kind}
              branchInventory={product.branch_inventory}
            />
          </div>
        </div>

        <ProductDetailTabs
          productName={product.name}
          productSlug={product.slug}
          description={product.description ?? product.short_description}
          specifications={product.specifications}
          reviews={reviews}
        />

        {relatedProducts.length > 0 && (
          <section aria-labelledby="related-products-title" className="mt-12">
            <h2 id="related-products-title" className="text-2xl font-bold tracking-tight text-[#1429a6]">
              Related products
            </h2>
            <ApplianceProductGrid
              cards={relatedProducts}
              emptyMessage="No related products available."
            />
          </section>
        )}
      </div>
    </main>
  )
}

