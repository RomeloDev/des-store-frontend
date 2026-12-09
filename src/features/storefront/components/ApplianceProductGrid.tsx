import { AirVent } from 'lucide-react'
import type { ProductCard } from '@/features/storefront/types'

interface ApplianceProductGridProps {
  cards: ProductCard[]
}

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

export default function ApplianceProductGrid({ cards }: ApplianceProductGridProps) {
  if (cards.length === 0) {
    return <p className="mt-4 text-sm text-slate-600">No Air Conditioning products are available yet.</p>
  }

  return (
    <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map(({ brand, products }) => (
        <li key={products.id} className="overflow-hidden rounded-2xl border border-[#d9e6f2] bg-white">
          <div className="grid aspect-[4/3] place-items-center bg-[#e4eff9]">
            <AirVent aria-hidden="true" strokeWidth={1} className="size-20 text-[#315c91]" />
          </div>
          <div className="p-4">
            <p className="text-xs font-semibold text-slate-600">{brand.name}</p>
            <h3 className="mt-1 font-semibold leading-snug">{products.name}</h3>
            <p className="mt-2 font-bold text-[#ad2620]">{peso.format(Number(products.price.amount))}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
