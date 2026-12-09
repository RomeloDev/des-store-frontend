'use client'

import { useState } from 'react'
import type { SpecificationSection } from '@/features/storefront/types'

interface ProductDetailTabsProps {
  productName: string
  description?: string | null
  specifications: SpecificationSection[]
}

type TabKey = 'description' | 'reviews'

export default function ProductDetailTabs({
  productName,
  description,
  specifications,
}: ProductDetailTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('description')

  return (
    <section aria-label="Product details" className="mt-10 rounded-2xl border border-[#d9e6f2] bg-white p-5 sm:p-8">
      <div role="tablist" aria-label="Product information tabs" className="flex gap-6 border-b border-[#d9e6f2]">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'description'}
          onClick={() => setActiveTab('description')}
          className={`-mb-px border-b-2 pb-3 text-sm font-semibold transition-colors ${
            activeTab === 'description'
              ? 'border-[#1429a6] text-[#10254c]'
              : 'border-transparent text-slate-600 hover:text-[#10254c]'
          }`}
        >
          Description
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'reviews'}
          onClick={() => setActiveTab('reviews')}
          className={`-mb-px border-b-2 pb-3 text-sm font-semibold transition-colors ${
            activeTab === 'reviews'
              ? 'border-[#1429a6] text-[#10254c]'
              : 'border-transparent text-slate-600 hover:text-[#10254c]'
          }`}
        >
          Reviews (0)
        </button>
      </div>

      {activeTab === 'description' ? (
        <div role="tabpanel" className="mt-6 space-y-6">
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
        </div>
      ) : (
        <div role="tabpanel" className="mt-6 space-y-3">
          <h2 className="text-xl font-bold text-[#10254c]">Reviews</h2>
          <p className="text-sm text-slate-600">There are no reviews yet.</p>
          <p className="text-sm text-slate-500">
            Be the first to review &ldquo;{productName}&rdquo; once customer reviews are enabled.
          </p>
        </div>
      )}
    </section>
  )
}

