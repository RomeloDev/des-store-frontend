'use client'

import Image from 'next/image'
import { useState } from 'react'
import { AirVent } from 'lucide-react'
import type { ProductImage } from '@/features/storefront/types'
import { resolveStorefrontImageUrl } from '@/features/storefront/utils'

interface ProductGalleryProps {
  productName: string
  brandName: string
  images: ProductImage[]
  onSale?: boolean
}

export default function ProductGallery({
  productName,
  brandName,
  images,
  onSale = false,
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const activeImage = images[selectedIndex] ?? images[0] ?? null
  const activeUrl = resolveStorefrontImageUrl(activeImage?.path)

  return (
    <div className="flex flex-col gap-3">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-[#d9e6f2] bg-white p-6">
        <span className="absolute left-4 top-4 z-10 rounded-md bg-[#eef5fb] px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[#10254c]">
          {brandName}
        </span>
        {onSale && (
          <span className="absolute right-4 top-4 z-10 rounded-full bg-[#ffe600] px-3 py-1 text-xs font-bold text-[#10254c] shadow-sm">
            Sale!
          </span>
        )}
        {activeUrl ? (
          <Image
            src={activeUrl}
            alt={activeImage?.alt_text || productName}
            fill
            unoptimized
            priority
            sizes="(min-width: 1024px) 460px, 92vw"
            className="object-contain p-6"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-[#315c91]">
            <AirVent aria-hidden="true" strokeWidth={1} className="size-36" />
            <span className="text-xs font-medium text-slate-500">Product image coming soon</span>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <ul aria-label="Product thumbnails" className="flex flex-wrap gap-2">
          {images.map((img, index) => {
            const thumbUrl = resolveStorefrontImageUrl(img.path)
            const isSelected = index === selectedIndex

            return (
              <li key={`${img.path}-${index}`}>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`View image ${index + 1} of ${images.length}`}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`relative size-16 overflow-hidden rounded-lg border bg-white p-1 transition-colors ${
                    isSelected
                      ? 'border-[#1429a6] ring-2 ring-[#1429a6]/25'
                      : 'border-[#d9e6f2] hover:border-[#9ab8dd]'
                  }`}
                >
                  {thumbUrl ? (
                    <Image
                      src={thumbUrl}
                      alt={img.alt_text || `${productName} thumbnail ${index + 1}`}
                      fill
                      unoptimized
                      sizes="64px"
                      className="object-contain p-1"
                    />
                  ) : (
                    <AirVent aria-hidden="true" className="mx-auto size-8 text-[#315c91]" />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

