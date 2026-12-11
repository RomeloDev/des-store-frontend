'use client'

import { Tabs } from '@base-ui/react/tabs'
import type { ProductReview, SpecificationSection } from '@/features/storefront/types'
import ProductReviewForm from './ProductReviewForm'

interface ProductDetailTabsProps {
  productName: string
  productSlug: string
  description?: string | null
  specifications: SpecificationSection[]
  reviews: ProductReview[] | null
}

const tabClass = '-mb-px border-b-2 border-transparent pb-3 text-sm font-semibold text-slate-600 transition-colors hover:text-[#10254c] aria-selected:border-[#1429a6] aria-selected:text-[#10254c] focus-visible:outline-2 focus-visible:outline-[#1429a6]'

export default function ProductDetailTabs({
  productName,
  productSlug,
  description,
  specifications,
  reviews,
}: ProductDetailTabsProps) {
  return (
    <section aria-label="Product details" className="mt-10 rounded-2xl border border-[#d9e6f2] bg-white p-5 sm:p-8">
      <Tabs.Root defaultValue="description">
        <Tabs.List aria-label="Product information tabs" activateOnFocus className="flex gap-6 border-b border-[#d9e6f2]">
          <Tabs.Tab value="description" className={tabClass}>Description</Tabs.Tab>
          <Tabs.Tab value="reviews" className={tabClass}>
            {reviews === null ? 'Reviews' : `Reviews (${reviews.length})`}
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="description" keepMounted className="mt-6 space-y-6">
          <h2 className="text-xl font-bold text-[#10254c]">Description</h2>
          {description && (
            <p className="max-w-3xl text-sm leading-relaxed text-slate-700">{description}</p>
          )}
          {specifications.length > 0 ? (
            <div className="space-y-6">
              {specifications.map((section, sectionIndex) => (
                <div key={`${section.title}-${sectionIndex}`} className="overflow-hidden rounded-xl border border-[#d9e6f2]">
                  <div className="bg-[#f8fbff] px-4 py-3 text-sm font-bold text-[#10254c]">
                    {section.title}
                  </div>
                  <table className="w-full border-collapse text-sm">
                    <tbody>
                      {section.rows.map((row, rowIndex) => (
                        <tr key={`${row.label}-${rowIndex}`} className="border-t border-[#e6eff8]">
                          <th
                            scope="row"
                            className="w-2/5 bg-white px-4 py-3 text-left font-medium text-slate-600"
                          >
                            {row.label}
                          </th>
                          <td className="px-4 py-3 text-slate-800">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          ) : (
            !description && (
              <p className="text-sm text-slate-600">
                Detailed specifications for {productName} are not available yet.
              </p>
            )
          )}
        </Tabs.Panel>

        <Tabs.Panel value="reviews" keepMounted className="mt-6 space-y-3">
          <h2 className="text-xl font-bold text-[#10254c]">Reviews</h2>
          {reviews === null ? (
            <p className="text-sm text-slate-600">Reviews are temporarily unavailable.</p>
          ) : reviews.length === 0 ? (
            <p className="text-sm text-slate-600">There are no reviews yet.</p>
          ) : (
            <ul className="divide-y divide-[#d9e6f2]">
              {reviews.map((review) => (
                <li key={review.id} className="space-y-2 py-4">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <p className="font-semibold text-[#10254c]">{review.reviewer_name?.trim() || 'Anonymous'}</p>
                    <p className="text-sm text-slate-600">{review.rating} out of 5 stars</p>
                  </div>
                  <p className="text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-slate-700">
                    {review.content}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <ProductReviewForm key={productSlug} productSlug={productSlug} />
        </Tabs.Panel>
      </Tabs.Root>
    </section>
  )
}

