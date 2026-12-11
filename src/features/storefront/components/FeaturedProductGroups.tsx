import { ImageOff } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { FeaturedProductSection } from '@/features/storefront/types'
import { formatPeso } from '@/features/storefront/utils'

interface FeaturedProductGroupsProps {
  sections: FeaturedProductSection[]
}

export default function FeaturedProductGroups({ sections }: FeaturedProductGroupsProps) {
  return sections.map(({ category, products }) => {
    const headingId = `featured-${category.slug}-title`

    return (
      <section key={category.slug} aria-labelledby={headingId} className="mt-12">
        <h2 id={headingId} className="text-2xl font-bold tracking-tight">
          Featured {category.name}
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {products.map(({ products: product, brand, image }) => (
            <li key={product.id}>
              <Link
                href={`/store/${product.slug}`}
                className="block h-full overflow-hidden rounded-2xl border border-[#d9e6f2] bg-white focus-visible:outline-2 focus-visible:outline-[#1429a6]"
              >
                <div className="relative grid aspect-[4/3] place-items-center bg-[#e4eff9]">
                  {image?.path ? (
                    <Image
                      src={image.path}
                      alt={image.alt_text ?? ''}
                      fill
                      unoptimized
                      sizes="(min-width: 1280px) 296px, (min-width: 768px) 25vw, 50vw"
                      className="object-contain p-3"
                    />
                  ) : (
                    <ImageOff aria-hidden="true" strokeWidth={1} className="size-16 text-[#315c91] sm:size-24" />
                  )}
                </div>
                <div className="p-3 sm:p-4">
                  <p className="text-xs font-semibold text-slate-600">{brand.name}</p>
                  <h3 className="mt-1 text-sm font-semibold leading-snug sm:text-base">{product.name}</h3>
                  <p className="mt-2 text-base font-bold text-[#ad2620]">{formatPeso(product.price.amount)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    )
  })
}
