import Image from 'next/image'
import Link from 'next/link'
import { AirVent } from 'lucide-react'
import type { ProductCard } from '@/features/storefront/types'
import { formatPeso, resolveStorefrontImageUrl } from '@/features/storefront/utils'

interface ApplianceProductGridProps {
  cards: ProductCard[]
  emptyMessage?: string
}

export default function ApplianceProductGrid({
  cards,
  emptyMessage = 'No Air Conditioning products are available yet.',
}: ApplianceProductGridProps) {
  if (cards.length === 0) {
    return <p className="mt-4 text-sm text-slate-600">{emptyMessage}</p>
  }

  return (
    <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map(({ brand, products, image }) => {
        const imageUrl = resolveStorefrontImageUrl(image?.path)
        const isOnSale = Boolean(products.price.on_sale && products.price.compare_at_amount)

        return (
          <li key={products.id} className="group">
            <Link
              href={`/store/${products.slug}`}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#d9e6f2] bg-white transition-colors hover:border-[#9ab8dd] focus-visible:outline-2 focus-visible:outline-[#1429a6]"
            >
              <div className="relative grid aspect-[4/3] place-items-center bg-[#e4eff9] p-3">
                {isOnSale && (
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-[#ffe600] px-2.5 py-0.5 text-xs font-bold text-[#10254c] shadow-sm">
                    Sale!
                  </span>
                )}
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={image?.alt_text || products.name}
                    fill
                    unoptimized
                    sizes="(min-width: 1280px) 220px, (min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw"
                    className="object-contain p-3 transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                ) : (
                  <AirVent aria-hidden="true" strokeWidth={1} className="size-20 text-[#315c91]" />
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs font-semibold text-slate-600">{brand.name}</p>
                <h3 className="mt-1 font-semibold leading-snug text-[#10254c] group-hover:text-[#1429a6]">
                  {products.name}
                </h3>
                <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-2">
                  {isOnSale && products.price.compare_at_amount && (
                    <span className="text-xs text-slate-500 line-through">
                      {formatPeso(products.price.compare_at_amount)}
                    </span>
                  )}
                  <span className="font-bold text-[#ad2620]">
                    {formatPeso(products.price.amount)}
                  </span>
                </div>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
